import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve as resolvePath } from 'node:path';
import { fileURLToPath } from 'node:url';
import { __unstable__loadDesignSystem } from 'tailwindcss';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const srcDir = fileURLToPath(new URL('.', import.meta.url));

// `__unstable__loadDesignSystem` needs a `loadStylesheet` to resolve the `@import`s in the CSS it
// is given. The bare `tailwindcss` package does not bundle one (that lives in `@tailwindcss/node`,
// which is not a direct dependency here), so this resolves the same way Node already does: a bare
// specifier through `require.resolve`, a relative path against `base`.
async function loadStylesheet(id: string, base: string) {
  const path = id.startsWith('.') || id.startsWith('/') ? resolvePath(base, id) : require.resolve(id);
  return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
}

// Unprefixed on purpose: this design system only answers "is this token a valid Tailwind
// candidate at all?", which does not depend on the library's `asu` prefix.
const designSystem = await __unstable__loadDesignSystem(`@import 'tailwindcss/theme.css'; @import './theme.css';`, {
  base: srcDir,
  loadStylesheet,
});

// `group` and `peer` (optionally named, e.g. `peer/select-trigger`) compile to no CSS of their
// own, so the design system does not recognize them as candidates, but they are real utility
// classes that mark an ancestor for a `group-*`/`peer-*` variant elsewhere.
const MARKER_RE = /^(group|peer)(\/[\w-]+)?$/;

function isValidCandidate(token: string): boolean {
  return MARKER_RE.test(token) || designSystem.candidatesToCss([token])[0] !== null;
}

function isSourceFile(name: string, extensions: readonly string[]) {
  return extensions.some((ext) => name.endsWith(ext)) && !name.includes('.test.') && !name.includes('.stories.');
}

function listSourceFilesRecursive(dir: string, extensions: readonly string[]) {
  const results: string[] = [];
  let entries: import('node:fs').Dirent[];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    const full = `${dir}/${entry.name}`;
    if (entry.isDirectory()) results.push(...listSourceFilesRecursive(full, extensions));
    else if (isSourceFile(entry.name, extensions)) results.push(full);
  }
  return results;
}

const scanned = [
  ...listSourceFilesRecursive(fileURLToPath(new URL('./components', import.meta.url)), ['.tsx']),
  ...listSourceFilesRecursive(fileURLToPath(new URL('./lib', import.meta.url)), ['.ts']),
];

// Returns the span of the *inner*, delimiter-free text of a string-like leaf node, or null for
// any node kind that is not one of the string-literal or template-literal-part kinds.
function literalSpan(node: ts.Node): { start: number; end: number } | null {
  switch (node.kind) {
    case ts.SyntaxKind.StringLiteral:
    case ts.SyntaxKind.NoSubstitutionTemplateLiteral:
      return { start: node.getStart() + 1, end: node.getEnd() - 1 };
    case ts.SyntaxKind.TemplateHead:
    case ts.SyntaxKind.TemplateMiddle:
      return { start: node.getStart() + 1, end: node.getEnd() - 2 };
    case ts.SyntaxKind.TemplateTail:
      return { start: node.getStart() + 1, end: node.getEnd() - 1 };
    default:
      return null;
  }
}

type Violation = 'mixed prefix leftover' | 'unprefixed leftover';

// A mixed-prefix leftover is a string that carries at least one `asu:` token next to at least one
// other token that is still a valid, unprefixed candidate (a partial rewrite). An unprefixed
// leftover is a string with two or more tokens that are all valid, unprefixed candidates and no
// `asu:` token at all (a class string the prefix migration missed entirely). A single valid token
// with no `asu:` sibling is not flagged: on its own it is too easily an English word that happens
// to also be a utility name (e.g. "hidden", "table").
export function classifyClassString(text: string): { violation: Violation | null; tokens: string[] } {
  const tokens = text.split(/\s+/).filter((t) => t.length > 0);
  if (tokens.length === 0) return { violation: null, tokens };
  const hasPrefixed = tokens.some((t) => t.startsWith('asu:'));
  const unprefixedValid = tokens.filter((t) => !t.startsWith('asu:') && isValidCandidate(t));
  if (hasPrefixed && unprefixedValid.length > 0) return { violation: 'mixed prefix leftover', tokens: unprefixedValid };
  if (!hasPrefixed && tokens.length >= 2 && unprefixedValid.length === tokens.length) {
    return { violation: 'unprefixed leftover', tokens };
  }
  return { violation: null, tokens };
}

interface Finding {
  file: string;
  line: number;
  violation: Violation;
  tokens: string[];
  text: string;
}

function findViolations(file: string): Finding[] {
  const source = readFileSync(file, 'utf8');
  const scriptKind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, scriptKind);
  const findings: Finding[] = [];

  function visit(node: ts.Node) {
    const span = literalSpan(node);
    if (span) {
      const text = source.slice(span.start, span.end);
      const { violation, tokens } = classifyClassString(text);
      if (violation) {
        const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart());
        findings.push({ file, line: line + 1, violation, tokens, text });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return findings;
}

describe('asu prefix coverage', () => {
  it('scans a non-empty file list', () => {
    expect(scanned.length).toBeGreaterThan(0);
  });

  it.each(scanned)('%s has no unprefixed or partially prefixed Tailwind class string', (file) => {
    const findings = findViolations(file);
    expect(
      findings.map(
        (f) => `${f.violation} at line ${f.line}: ${JSON.stringify(f.text)} (tokens: ${f.tokens.join(', ')})`
      )
    ).toEqual([]);
  });

  it('flags a class string that mixes asu-prefixed and unprefixed utilities', () => {
    expect(classifyClassString('asu:flex gap-2').violation).toBe('mixed prefix leftover');
  });

  it('flags a class string left entirely unprefixed', () => {
    expect(classifyClassString('flex items-center').violation).toBe('unprefixed leftover');
  });

  it('does not flag prose', () => {
    expect(classifyClassString('Select a date').violation).toBeNull();
  });
});
