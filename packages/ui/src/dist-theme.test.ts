import { compileAppCss } from './test/compile-app-css';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const dist = fileURLToPath(new URL('../dist/theme.css', import.meta.url));

// Runs only after `pnpm build`. It checks the published file the way an application meets it.
describe.skipIf(!existsSync(dist))('dist/theme.css compiled by an application', () => {
  const compiled = existsSync(dist)
    ? compileAppCss({
        themePath: 'dist/theme.css',
        inlineClasses: ['text-primary-text', 'bg-red-500', 'dark:bg-muted'],
      })
    : '';

  it('generates the semantic color utilities', () => {
    expect(compiled).toMatch(/\.text-primary-text \{\s*color: var\(--color-primary-text\);/);
  });

  it('generates the classes the built components use', () => {
    expect(compiled).toMatch(/\.bg-primary \{\s*background-color: var\(--color-primary\);/);
  });

  it('keeps the application palette and the data-theme dark variant', () => {
    expect(compiled).toMatch(/--color-red-500: oklch\(/);
    expect(compiled).toContain(':where([data-theme=dark], [data-theme=dark] *)');
    expect(compiled).not.toContain('--color-*: initial');
  });

  it('resolves from the bare package name through the style export condition', () => {
    const viaPackage = compileAppCss({ viaPackage: true, inlineClasses: ['bg-primary'] });
    expect(viaPackage).toMatch(/\.bg-primary \{\s*background-color: var\(--color-primary\);/);
    expect(viaPackage).toContain('[data-theme=dark]');
  });
});
