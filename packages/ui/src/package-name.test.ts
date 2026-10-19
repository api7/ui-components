import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const srcDir = fileURLToPath(new URL('.', import.meta.url));

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(ts|tsx|css)$/.test(name) ? [path] : [];
  });
}

describe('package name', () => {
  // Doc comments in src ship in dist as editor hover text, so they must name the published package.
  it('never refers to the package by its former scoped name', () => {
    const offenders = files(srcDir).filter((file) => /@api7\/ui(?![-\w])/.test(readFileSync(file, 'utf8')));
    expect(offenders.map((file) => file.slice(srcDir.length))).toEqual([]);
  });
});
