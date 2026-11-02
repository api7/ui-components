import { classStrings, splitVariants } from './test/class-strings';
import { listAllTypeScriptFiles, listSourceFiles } from './test/source-files';
import { describe, expect, it } from 'vitest';

const scanned = listSourceFiles();

const SIDES = ['tl', 'tr', 'bl', 'br', 'ss', 'se', 'es', 'ee', 't', 'r', 'b', 'l', 's', 'e'];
const FAMILIES = 'gray|slate|blue|green|red|yellow|orange|cyan|indigo|purple|pink';

// Classes the theme does not define, so they would silently fall back to the Tailwind default of the application. Each rule
// matches one utility, with its variants already removed.
const FORBIDDEN = [
  /^rounded$/,
  /^rounded-(?:xs|xl|[2-4]xl)$/,
  new RegExp(`^rounded-(?:${SIDES.join('|')})-(?:xs|xl|[2-4]xl)$`),
  new RegExp(`^rounded-(?:${SIDES.join('|')})$`),
  /^rounded-\[/,
  // shadcn's sidebar and chart tokens are not part of this theme; only the two sidebar tokens the
  // theme defines (sidebar-accent, sidebar-indicator) are allowed.
  /^(?:bg|text|border|ring)-(?:sidebar(?!-(?:accent|indicator)(?![\w-]))|chart)(?:-|$)/,
];

// Raw palette classes are not allowed anywhere, behind a variant such as `dark:` or not. A
// component uses semantic tokens or private theme variables.
const RAW_PALETTE = new RegExp(`^(?:bg|text|border|ring|fill|stroke|outline)-(?:${FAMILIES})-\\d`);

function utilities(text: string): string[] {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => splitVariants(token).utility);
}

function matches(rule: RegExp, text: string): boolean {
  return utilities(text).some((utility) => rule.test(utility));
}

function violations(path: string, source: string): string[] {
  return classStrings(path, source).flatMap(({ line, text }) =>
    [...FORBIDDEN, RAW_PALETTE].filter((rule) => matches(rule, text)).map((rule) => `line ${line}: ${text} (${rule})`)
  );
}

describe('component class names', () => {
  it('scans a non-empty file list', () => {
    expect(scanned.length).toBeGreaterThan(0);
  });

  it.each(scanned.map(({ path, source }) => [path, source]))(
    '%s only uses classes defined by the theme',
    (path, source) => {
      expect(violations(path, source)).toEqual([]);
    }
  );

  it.each(listAllTypeScriptFiles().map(({ path, source }) => [path, source]))(
    '%s has no class left with the dropped library prefix',
    (path, source) => {
      const left = classStrings(path, source).filter(({ text }) => /(?<![\w-])asu:/.test(text));
      expect(left.map(({ line, text }) => `line ${line}: ${text}`)).toEqual([]);
    }
  );

  it('allows owned radius sizes and flags unowned ones', () => {
    expect(matches(FORBIDDEN[1], 'rounded-xl')).toBe(true);
    expect(matches(FORBIDDEN[1], 'rounded-lg')).toBe(false);
    expect(matches(FORBIDDEN[1], 'rounded-md')).toBe(false);
  });

  it('flags a disallowed side radius size', () => {
    expect(matches(FORBIDDEN[2], 'rounded-l-lg')).toBe(false);
    expect(matches(FORBIDDEN[2], 'rounded-tr-lg')).toBe(false);
    expect(matches(FORBIDDEN[2], 'rounded-l-xl')).toBe(true);
    expect(matches(FORBIDDEN[2], 'rounded-tr-xl')).toBe(true);
    expect(matches(FORBIDDEN[2], 'rounded-b-2xl')).toBe(true);
    expect(matches(FORBIDDEN[2], 'rounded-l-sm')).toBe(false);
    expect(matches(FORBIDDEN[2], 'rounded-r-full')).toBe(false);
  });

  it('flags a bare side radius with no size suffix', () => {
    expect(matches(FORBIDDEN[3], 'rounded-t')).toBe(true);
    expect(matches(FORBIDDEN[3], 'rounded-tr')).toBe(true);
    expect(matches(FORBIDDEN[3], 'rounded-l-sm')).toBe(false);
    expect(matches(FORBIDDEN[3], 'rounded-r-none')).toBe(false);
  });

  it('allows only the sidebar tokens this theme defines', () => {
    expect(matches(FORBIDDEN[5], 'bg-sidebar-accent')).toBe(false);
    expect(matches(FORBIDDEN[5], 'bg-sidebar-indicator')).toBe(false);
    expect(matches(FORBIDDEN[5], 'bg-sidebar')).toBe(true);
    expect(matches(FORBIDDEN[5], 'bg-sidebar-primary')).toBe(true);
    expect(matches(FORBIDDEN[5], 'text-sidebar-accent-foreground')).toBe(true);
    expect(matches(FORBIDDEN[5], 'bg-chart-1')).toBe(true);
  });

  it('flags a raw palette class', () => {
    expect(matches(RAW_PALETTE, 'bg-blue-100')).toBe(true);
    expect(matches(RAW_PALETTE, 'text-red-700')).toBe(true);
    expect(matches(RAW_PALETTE, 'bg-primary')).toBe(false);
  });

  it('flags a raw palette class behind the dark variant', () => {
    expect(matches(RAW_PALETTE, 'dark:bg-blue-900')).toBe(true);
    expect(matches(RAW_PALETTE, 'dark:text-red-300')).toBe(true);
    expect(matches(RAW_PALETTE, 'dark:bg-input/30')).toBe(false);
    expect(matches(RAW_PALETTE, 'dark:hover:bg-muted/50')).toBe(false);
  });

  it('allows the dark variant on semantic tokens', () => {
    for (const rule of FORBIDDEN) expect(matches(rule, 'dark:bg-input/30')).toBe(false);
  });
});
