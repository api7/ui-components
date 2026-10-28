import { compileAppCss } from './test/compile-app-css';
import { describe, expect, it } from 'vitest';

// The application's side of the contract: Tailwind first, then the library theme.
const compiled = compileAppCss({
  themePath: 'src/theme.css',
  inlineClasses: ['text-primary-text', 'bg-red-500', 'dark:bg-muted'],
});

function utilitiesLayer(css: string): string {
  const start = css.indexOf('@layer utilities {');
  expect(start).toBeGreaterThan(-1);
  return css.slice(start);
}

describe('theme.css compiled by an application', () => {
  it('generates a utility for each semantic color token', () => {
    expect(compiled).toMatch(/\.text-primary-text \{\s*color: var\(--color-primary-text\);/);
  });

  it('generates the classes the components use without the application listing them', () => {
    expect(compiled).toMatch(/\.bg-primary \{\s*background-color: var\(--color-primary\);/);
    expect(compiled).toMatch(/\.rounded-md \{\s*border-radius: var\(--radius-md\);/);
  });

  it('puts the component classes in the utilities layer of the application', () => {
    const layer = utilitiesLayer(compiled);
    expect(layer).toContain('.bg-primary');
    expect(layer).toContain('.text-primary-text');
  });

  it('keeps the application palette, so bg-red-500 is still the Tailwind red', () => {
    expect(compiled).toMatch(/--color-red-500: oklch\(/);
    expect(compiled).toMatch(/\.bg-red-500 \{\s*background-color: var\(--color-red-500\);/);
    expect(compiled).not.toContain('--color-*: initial');
  });

  it('makes dark: follow the data-theme attribute', () => {
    expect(compiled).toContain(':where([data-theme=dark], [data-theme=dark] *)');
    expect(compiled).toMatch(/\.dark\\:bg-muted/);
  });
});
