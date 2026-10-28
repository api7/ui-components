import { classStrings, splitVariants } from './test/class-strings';
import { listSourceFiles } from './test/source-files';
import { describe, expect, it } from 'vitest';

// Without the library's reset, a border is drawn in `currentColor`, so every class string that sets
// a border width must also say which color the border has.

const SIDE = '(?:-[xytrblse])?';
const WIDTH = new RegExp(`^(?:border${SIDE}(?:-[1-9]\\d*|-\\[\\d[^\\]]*\\])?|divide-[xy](?:-[1-9]\\d*)?)$`);
const NON_COLOR =
  /^(?:solid|dashed|dotted|double|none|hidden|collapse|separate|spacing.*|reverse|\d.*|\[\d.*|\(length.*)$/;
const COLOR = new RegExp(`^(?:border|divide)${SIDE}-(.+)$`);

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
    .map((token) => ({ token, ...splitVariants(token) }));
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

function findings(path: string, source: string): string[] {
  return classStrings(path, source).flatMap(({ line, text }) => {
    const missing = bordersWithoutColor(text);
    return missing.length > 0 ? [`line ${line}: ${missing.join(', ')}`] : [];
  });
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
    expect(bordersWithoutColor('border border-input')).toEqual([]);
  });

  it('rejects a border without a color', () => {
    expect(bordersWithoutColor('border rounded-md')).toEqual(['border']);
  });

  it('rejects a descendant border that only has an unvarianted color', () => {
    expect(bordersWithoutColor('[&_tr]:border-b border-border')).toEqual(['[&_tr]:border-b']);
  });

  it('accepts a descendant border that has the same variant on its color', () => {
    expect(bordersWithoutColor('[&_tr]:border-b [&_tr]:border-border')).toEqual([]);
  });
});
