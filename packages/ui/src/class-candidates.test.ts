import { classStrings, splitVariants } from './test/class-strings';
import { listSourceFiles } from './test/source-files';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve as resolvePath } from 'node:path';
import { fileURLToPath } from 'node:url';
import { __unstable__loadDesignSystem } from 'tailwindcss';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const srcDir = fileURLToPath(new URL('.', import.meta.url));

// `__unstable__loadDesignSystem` needs a `loadStylesheet` to resolve the `@import`s. A bare
// specifier resolves through Node, a relative path against `base`.
async function loadStylesheet(id: string, base: string) {
  const path = id.startsWith('.') || id.startsWith('/') ? resolvePath(base, id) : require.resolve(id);
  return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
}

// The design system of an application that follows the documented contract.
const designSystem = await __unstable__loadDesignSystem(`@import 'tailwindcss/theme.css'; @import './theme.css';`, {
  base: srcDir,
  loadStylesheet,
});

// `group` and `peer` (optionally named) compile to no CSS of their own, but they are real classes
// that mark an ancestor for a `group-*` or `peer-*` variant elsewhere.
const MARKER = /^(group|peer)(\/[\w-]+)?$/;

export function isValidCandidate(token: string): boolean {
  return MARKER.test(token) || designSystem.candidatesToCss([token])[0] !== null;
}

// A string counts as a class string when it has two or more tokens and at least one of them is a
// valid candidate, so prose is left alone. A token of such a string that is not a candidate is a
// class that compiles to nothing, usually a typo or a token the theme does not define.
export function unknownClasses(text: string): string[] {
  const tokens = text.split(/\s+/).filter(Boolean);
  if (tokens.length < 2 || !tokens.some(isValidCandidate)) return [];
  return tokens.filter((token) => !isValidCandidate(token));
}

describe('class candidates', () => {
  it.each(listSourceFiles().map(({ path, source }) => [path, source]))(
    '%s has no class that compiles to nothing',
    (path, source) => {
      const unknown = classStrings(path, source).flatMap(({ line, text }) =>
        unknownClasses(text).map((token) => `line ${line}: ${token}`)
      );
      expect(unknown).toEqual([]);
    }
  );

  it('flags a typo among valid classes', () => {
    expect(unknownClasses('flex text-muted-foregound gap-2')).toEqual(['text-muted-foregound']);
  });

  it('accepts the theme tokens and the group markers', () => {
    expect(unknownClasses('group/row bg-primary text-primary-text dark:bg-muted')).toEqual([]);
  });

  it('does not flag prose', () => {
    expect(unknownClasses('Select a date')).toEqual([]);
  });

  it('keeps splitVariants available to the guards', () => {
    expect(splitVariants('hover:bg-primary').utility).toBe('bg-primary');
  });
});
