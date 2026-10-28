import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageDir = fileURLToPath(new URL('../..', import.meta.url));

// Compiles the CSS of an application that follows the documented contract: Tailwind, then the
// library theme. Automatic source detection is off, so only the classes the theme file points
// Tailwind at, the extra CSS, and `inlineClasses` end up in the output. `themePath` is relative to
// the package directory.
export function compileAppCss({
  themePath,
  extraCss = '',
  inlineClasses = [],
}: {
  themePath: string;
  extraCss?: string;
  inlineClasses?: string[];
}): string {
  // The scratch directory sits inside the package so that `@import 'tailwindcss'` resolves.
  const cache = join(packageDir, 'node_modules/.cache');
  mkdirSync(cache, { recursive: true });
  const dir = mkdtempSync(join(cache, 'compile-app-css-'));
  try {
    const entry = join(dir, 'entry.css');
    const output = join(dir, 'out.css');
    const theme = relative(dir, join(packageDir, themePath));
    writeFileSync(
      entry,
      [
        `@import 'tailwindcss' source(none);`,
        `@import '${theme}';`,
        extraCss,
        inlineClasses.length > 0 ? `@source inline("${inlineClasses.join(' ')}");` : '',
      ].join('\n')
    );
    execFileSync(join(packageDir, 'node_modules/.bin/tailwindcss'), ['-i', entry, '-o', output], {
      cwd: packageDir,
      stdio: 'pipe',
    });
    return readFileSync(output, 'utf8');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
