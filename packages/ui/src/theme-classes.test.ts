import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

function isSourceFile(name: string, extensions: readonly string[]) {
  return extensions.some((ext) => name.endsWith(ext)) && !name.includes('.test.') && !name.includes('.stories.');
}

function listSourceFilesRecursive(dir: string, extensions: readonly string[]) {
  const results: { dir: string; file: string }[] = [];
  let entries: import('node:fs').Dirent[];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      results.push(...listSourceFilesRecursive(join(dir, entry.name), extensions));
    } else if (isSourceFile(entry.name, extensions)) {
      results.push({ dir, file: entry.name });
    }
  }
  return results;
}

const componentsDir = fileURLToPath(new URL('./components', import.meta.url));
const libDir = fileURLToPath(new URL('./lib', import.meta.url));

const scanned = [...listSourceFilesRecursive(componentsDir, ['.tsx']), ...listSourceFilesRecursive(libDir, ['.ts'])];

const SIDES = ['tl', 'tr', 'bl', 'br', 'ss', 'se', 'es', 'ee', 't', 'r', 'b', 'l', 's', 'e'];

// Classes that compile to nothing with the API7 theme, so they would silently lose styling.
// Every pattern matches the class's `asu:` prefix explicitly: an unprefixed match would not be a
// real Tailwind class token in this codebase at all (see src/prefix.test.ts).
const FORBIDDEN = [
  /(?<![\w-])asu:rounded(?![\w-])/,
  /(?<![\w-])asu:rounded-(?:xs|lg|xl|[2-4]xl)(?![\w-])/,
  new RegExp(`(?<![\\w-])asu:rounded-(?:${SIDES.join('|')})-(?:xs|lg|xl|[2-4]xl)(?![\\w-])`),
  new RegExp(`(?<![\\w-])asu:rounded-(?:${SIDES.join('|')})(?![\\w-])`),
  /(?<![\w-])asu:rounded-\[/,
  // shadcn's sidebar and chart tokens are not part of this theme; only the two sidebar tokens the
  // theme defines (sidebar-accent, sidebar-indicator) are allowed.
  /(?<![\w-])asu:(?:bg|text|border|ring)-(?:sidebar(?!-(?:accent|indicator)(?![\w-]))|chart)(?:-|\b)/,
];

// Raw palette classes are reserved for Badge, the one component allowed to bypass semantic tokens.
const RAW_PALETTE =
  /(?<![\w-])asu:(?:bg|text|border|ring|fill|stroke|outline)-(?:gray|slate|blue|green|red|yellow|orange|cyan|indigo|purple|pink)-\d/;

// A dark variant may combine with semantic tokens anywhere, but a raw palette step behind it is Badge's alone.
const RAW_PALETTE_DARK =
  /(?<![\w-])asu:dark:(?:bg|text|border|ring|fill|stroke|outline)-(?:gray|slate|blue|green|red|yellow|orange|cyan|indigo|purple|pink)-\d/;

describe('component class names', () => {
  it('scans a non-empty file list', () => {
    expect(scanned.length).toBeGreaterThan(0);
  });

  it.each(scanned.map(({ dir, file }) => [dir, file]))('%s/%s only uses classes defined by the theme', (dir, file) => {
    const source = readFileSync(join(dir, file), 'utf8');
    for (const pattern of FORBIDDEN) expect(source).not.toMatch(pattern);
    if (file !== 'badge.tsx') {
      expect(source).not.toMatch(RAW_PALETTE);
      expect(source).not.toMatch(RAW_PALETTE_DARK);
    }
  });

  it('flags a forbidden bare rounded class', () => {
    expect('className="asu:rounded-lg"').toMatch(FORBIDDEN[1]);
    expect('className="asu:rounded-md"').not.toMatch(FORBIDDEN[1]);
  });

  it('flags a disallowed side radius size', () => {
    expect('asu:rounded-l-lg').toMatch(FORBIDDEN[2]);
    expect('asu:rounded-tr-xl').toMatch(FORBIDDEN[2]);
    expect('asu:rounded-b-2xl').toMatch(FORBIDDEN[2]);
    expect('asu:rounded-l-sm').not.toMatch(FORBIDDEN[2]);
    expect('asu:rounded-r-full').not.toMatch(FORBIDDEN[2]);
  });

  it('flags a bare side radius with no size suffix', () => {
    expect('asu:rounded-t').toMatch(FORBIDDEN[3]);
    expect('asu:rounded-tr').toMatch(FORBIDDEN[3]);
    expect('asu:rounded-l-sm').not.toMatch(FORBIDDEN[3]);
    expect('asu:rounded-r-none').not.toMatch(FORBIDDEN[3]);
  });

  it('allows only the sidebar tokens this theme defines', () => {
    const sidebarRule = FORBIDDEN.find((rule) => rule.source.includes('sidebar')) as RegExp;
    expect('asu:bg-sidebar-accent').not.toMatch(sidebarRule);
    expect('asu:bg-sidebar-indicator').not.toMatch(sidebarRule);
    expect('asu:bg-sidebar').toMatch(sidebarRule);
    expect('asu:bg-sidebar-primary').toMatch(sidebarRule);
    expect('asu:text-sidebar-accent-foreground').toMatch(sidebarRule);
    expect('asu:bg-chart-1').toMatch(sidebarRule);
  });

  it('flags a raw palette class outside Badge', () => {
    expect('asu:bg-blue-100').toMatch(RAW_PALETTE);
    expect('asu:text-red-700').toMatch(RAW_PALETTE);
    expect('asu:bg-primary').not.toMatch(RAW_PALETTE);
  });

  it('flags a raw palette class behind the dark variant outside Badge', () => {
    expect('asu:dark:bg-blue-900').toMatch(RAW_PALETTE_DARK);
    expect('asu:dark:text-red-300').toMatch(RAW_PALETTE_DARK);
    expect('asu:dark:bg-input/30').not.toMatch(RAW_PALETTE_DARK);
    expect('asu:dark:hover:bg-muted/50').not.toMatch(RAW_PALETTE_DARK);
  });

  it('allows the dark variant on semantic tokens', () => {
    for (const rule of FORBIDDEN) expect('asu:dark:bg-input/30').not.toMatch(rule);
  });
});
