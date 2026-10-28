import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageDir = fileURLToPath(new URL('../..', import.meta.url));

// Compiles the CSS of an application that follows the documented contract: Tailwind, then the
// library theme. Automatic source detection is off, so only the classes the theme file points
// Tailwind at, the extra CSS, and `inlineClasses` end up in the output. `themePath` is relative to
// the package directory. With `viaPackage`, the theme is imported as `@api7/ui-components` through
// a link to the package directory, which is how an application resolves it from node_modules.
export function compileAppCss({
  themePath = 'dist/theme.css',
  viaPackage = false,
  extraCss = '',
  inlineClasses = [],
}: {
  themePath?: string;
  viaPackage?: boolean;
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
    let theme = relative(dir, join(packageDir, themePath));
    if (viaPackage) {
      const link = join(dir, 'node_modules/@api7/ui-components');
      mkdirSync(dirname(link), { recursive: true });
      symlinkSync(packageDir, link, 'dir');
      theme = '@api7/ui-components';
    }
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
