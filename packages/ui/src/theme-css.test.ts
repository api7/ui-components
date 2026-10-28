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

  // The README tells applications that an `@theme` block cannot change a color of a page whose root has
  // data-theme, because Tailwind emits `@theme` values inside the theme layer and the unlayered
  // data-theme rules of the library win over layered declarations.
  describe('an @theme override of a theme-dependent color', () => {
    const overridden = compileAppCss({
      themePath: 'src/theme.css',
      extraCss: '@theme { --color-primary: red; }',
    });
    const layerStart = overridden.indexOf('@layer theme {');
    const layerEnd = overridden.indexOf('\n}\n', layerStart);

    it('lands inside the theme layer', () => {
      const override = overridden.indexOf('--color-primary: red;');
      expect(layerStart).toBeGreaterThan(-1);
      expect(override).toBeGreaterThan(layerStart);
      expect(override).toBeLessThan(layerEnd);
    });

    it('sits below data-theme rules that are not in any layer', () => {
      for (const selector of ['[data-theme=light]', '[data-theme=dark]']) {
        // A rule that starts at the first column is at the top level of the output, so it has no layer.
        const rule = overridden.indexOf(`\n${selector} {`);
        expect(rule).toBeGreaterThan(layerEnd);
        expect(overridden.slice(rule, overridden.indexOf('\n}', rule))).toContain('--color-primary:');
      }
    });
  });
});
