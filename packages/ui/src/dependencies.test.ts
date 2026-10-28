import { readFileSync, readdirSync, statSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const srcDir = fileURLToPath(new URL('.', import.meta.url));
const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    // `src/test` holds helpers for the tests, which are not part of the shipped package.
    if (statSync(path).isDirectory()) return path === join(srcDir, 'test') ? [] : sources(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

// Doc comments contain example imports of the package itself, which are not real imports.
function withoutComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

function packageName(specifier: string): string {
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

describe('package manifest', () => {
  it('declares every package the shipped source imports', () => {
    const declared = new Set([
      ...Object.keys(manifest.dependencies ?? {}),
      ...Object.keys(manifest.peerDependencies ?? {}),
    ]);
    const imported = new Set<string>();
    for (const file of sources(srcDir)) {
      for (const match of withoutComments(readFileSync(file, 'utf8')).matchAll(/(?:from|import)\s*\(?\s*'([^']+)'/g)) {
        const specifier = match[1];
        if (specifier.startsWith('.') || specifier.startsWith('@/') || specifier.startsWith('node:')) continue;
        if (builtinModules.includes(specifier)) continue;
        imported.add(packageName(specifier));
      }
    }
    expect([...imported].filter((name) => !declared.has(name)).sort()).toEqual([]);
  });

  it('leaves react-day-picker to the application as a required peer dependency', () => {
    expect(manifest.peerDependencies).toHaveProperty('react-day-picker');
    expect(manifest.dependencies ?? {}).not.toHaveProperty('react-day-picker');
  });

  it('requires a Tailwind CSS version that understands the directives of theme.css', () => {
    // `@source not` and `@source inline` arrived in Tailwind CSS 4.1.
    const theme = readFileSync(new URL('./theme.css', import.meta.url), 'utf8');
    expect(theme).toContain('@source not');
    expect(manifest.peerDependencies?.tailwindcss).toBe('^4.1.0');
  });
});
