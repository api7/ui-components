import { listSourceFiles } from './test/source-files';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// Without the library's reset, a border is drawn in `currentColor`, so every class string that sets
// a border width must also say which color the border has. The `asu:` prefix is optional so that
// this keeps working after the prefix is dropped.

const SIDE = '(?:-[xytrblse])?';
const WIDTH = new RegExp(`^(?:border${SIDE}(?:-[1-9]\\d*|-\\[\\d[^\\]]*\\])?|divide-[xy](?:-[1-9]\\d*)?)$`);
const NON_COLOR =
  /^(?:solid|dashed|dotted|double|none|hidden|collapse|separate|spacing.*|reverse|\d.*|\[\d.*|\(length.*)$/;
const COLOR = new RegExp(`^(?:border|divide)${SIDE}-(.+)$`);

// Splits `a:b:[&_tr]:border-b` into its variants and its utility, ignoring colons inside brackets.
function splitToken(token: string): { variants: string; utility: string } {
  let depth = 0;
  let last = -1;
  for (let i = 0; i < token.length; i++) {
    const c = token[i];
    if (c === '[' || c === '(') depth++;
    else if (c === ']' || c === ')') depth--;
    else if (c === ':' && depth === 0) last = i;
  }
  const rest = token.slice(0, last + 1).replace(/^asu:/, '');
  return { variants: rest, utility: token.slice(last + 1) };
}

function isColor(utility: string): boolean {
  const match = COLOR.exec(utility.replace(/\/[\w.[\]%-]+$/, ''));
  return !!match && !NON_COLOR.test(match[1]) && !WIDTH.test(utility);
}

function isDescendantVariant(variants: string): boolean {
  return /(?:^|:)(?:\[&|\*)/.test(variants);
}

// Returns the border width classes of one class string that have no border color class.
export function bordersWithoutColor(text: string): string[] {
  const tokens = text
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => ({ token, ...splitToken(token) }));
  const colors = tokens.filter((t) => isColor(t.utility));
  return tokens
    .filter((t) => WIDTH.test(t.utility) && !/^(?:border|divide)-\w*-?0$/.test(t.utility))
    .filter(
      (width) =>
        !colors.some(
          (color) =>
            color.variants === width.variants || (color.variants === '' && !isDescendantVariant(width.variants))
        )
    )
    .map((t) => t.token);
}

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

function findings(path: string, source: string): string[] {
  const kind = path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, kind);
  const out: string[] = [];
  function visit(node: ts.Node) {
    const span = literalSpan(node);
    if (span) {
      const missing = bordersWithoutColor(source.slice(span.start, span.end));
      if (missing.length > 0) {
        const { line } = file.getLineAndCharacterOfPosition(node.getStart());
        out.push(`line ${line + 1}: ${missing.join(', ')}`);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return out;
}

describe('border color', () => {
  const files = listSourceFiles();

  it('scans a non-empty file list', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files.map(({ path, source }) => [path, source]))(
    '%s states the color of every border it draws',
    (path, source) => {
      expect(findings(path, source)).toEqual([]);
    }
  );

  it('accepts a border with a color', () => {
    expect(bordersWithoutColor('asu:border asu:border-input')).toEqual([]);
  });

  it('rejects a border without a color', () => {
    expect(bordersWithoutColor('asu:border asu:rounded-md')).toEqual(['asu:border']);
  });

  it('rejects a descendant border that only has an unvarianted color', () => {
    expect(bordersWithoutColor('asu:[&_tr]:border-b asu:border-border')).toEqual(['asu:[&_tr]:border-b']);
  });

  it('accepts a descendant border that has the same variant on its color', () => {
    expect(bordersWithoutColor('asu:[&_tr]:border-b asu:[&_tr]:border-border')).toEqual([]);
  });
});
