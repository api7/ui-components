import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const srcDir = fileURLToPath(new URL('..', import.meta.url));

function isSourceFile(name: string, extension: string) {
  return name.endsWith(extension) && !name.includes('.test.') && !name.includes('.stories.');
}

function walk(dir: string, extension: string): string[] {
  const results: string[] = [];
  let entries: import('node:fs').Dirent[];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full, extension));
    else if (isSourceFile(entry.name, extension)) results.push(full);
  }
  return results;
}

// Lists the library's own source: the `.tsx` files under `src/components` and the `.ts` files under
// `src/lib`, without tests and stories. Paths are relative to `src`.
export function listSourceFiles(): { path: string; source: string }[] {
  return [...walk(join(srcDir, 'components'), '.tsx'), ...walk(join(srcDir, 'lib'), '.ts')].map((file) => ({
    path: relative(srcDir, file),
    source: readFileSync(file, 'utf8'),
  }));
}

// Lists every `.ts` and `.tsx` file under `src`, tests and stories included, for guards that must
// also look at the class strings that tests assert on.
export function listAllTypeScriptFiles(): { path: string; source: string }[] {
  const all = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) return entry.name === '__screenshots__' ? [] : all(full);
      return /\.tsx?$/.test(entry.name) ? [full] : [];
    });
  return all(srcDir).map((file) => ({ path: relative(srcDir, file), source: readFileSync(file, 'utf8') }));
}
