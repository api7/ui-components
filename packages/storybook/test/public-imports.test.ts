import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('..', import.meta.url));
const PUBLIC = /^@api7\/ui-components(\/(form|data-table|tokens|styles\.css))?$/;

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

function specifiers(code: string): string[] {
  return [...code.matchAll(/(?:from|import)\s+'([^']+)'/g)].map((m) => m[1]);
}

describe('storybook uses the library like a consumer', () => {
  const files = [...sources(join(root, 'stories')), ...sources(join(root, '.storybook'))];

  it('finds the story files', () => {
    expect(files.filter((f) => f.endsWith('.stories.tsx')).length).toBeGreaterThan(0);
  });

  it.each(files)('%s imports library code only through public entry points', (file) => {
    const internal = specifiers(readFileSync(file, 'utf8')).filter((spec) => {
      if (spec.startsWith('@api7/')) return !PUBLIC.test(spec);
      if (spec.startsWith('@/')) return true;
      if (!spec.startsWith('.')) return false;
      // Relative imports are allowed only between files of the storybook config itself.
      return !(file.includes('.storybook') && /^\.\/[\w.-]+(\.css)?$/.test(spec));
    });
    expect(internal).toEqual([]);
  });
});
