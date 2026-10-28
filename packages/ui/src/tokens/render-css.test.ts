import { BADGE_STEPS } from './contrast';
import { FAMILIES, palette, STEPS } from './palette';
import { renderStoryThemeCss, renderThemeCss } from './render-css';
import { SEMANTIC_TOKENS, themes } from './semantic';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const css = renderThemeCss(palette, themes);

describe('renderThemeCss', () => {
  const lightStart = css.indexOf('[data-theme=light] {');
  const darkStart = css.indexOf('[data-theme=dark] {');
  const light = css.slice(lightStart, darkStart);
  const dark = css.slice(darkStart);

  it('registers the semantic colors as static theme variables in their light values', () => {
    expect(css).toMatch(/@theme static \{[^}]*--color-primary: #065FD4;/);
    expect(css).toMatch(/@theme static \{[^}]*--color-primary-text: #065FD4;/);
  });

  it('keeps the application palette, so it never resets the color scale', () => {
    expect(css).not.toContain('--color-*: initial');
    expect(css).not.toContain('--color-blue-600');
    expect(css).not.toContain('--color-white');
  });

  it('registers the two radii and the font family', () => {
    expect(css).toContain('--radius-sm: 2px;');
    expect(css).toContain('--radius-md: 4px;');
    expect(css).not.toContain('--radius-*: initial');
    expect(css).toContain('--font-sans: "Inter Variable", "Inter", ui-sans-serif, system-ui, sans-serif;');
  });

  it('has no library variable prefix, no inline theme, and no base layer', () => {
    expect(css).not.toContain('--asu-');
    expect(css).not.toContain('@theme inline');
    expect(css).not.toContain('@layer base');
  });

  it('imports the animations and tells Tailwind where the component classes are', () => {
    expect(css).toContain("@import './animations.css';");
    expect(css).toContain("@source './components';");
    expect(css).toContain("@source './lib';");
    expect(css).toContain("@source not './**/*.test.tsx';");
    expect(css).toContain("@source not './**/*.stories.tsx';");
  });

  it('registers a nearest-ancestor dark variant', () => {
    expect(css).toContain(
      '@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *):not(:where([data-theme=dark] [data-theme=light], [data-theme=dark] [data-theme=light] *)));'
    );
  });

  it('gives the page a light color scheme without the attribute', () => {
    expect(css).toMatch(/\n:root \{\n {2}color-scheme: light;\n\}/);
  });

  it('emits the light block before the dark block, since both match <html data-theme=dark> with equal specificity', () => {
    expect(lightStart).toBeGreaterThan(-1);
    expect(darkStart).toBeGreaterThan(lightStart);
    expect(light).toMatch(/^\[data-theme=light\] \{\n {2}color-scheme: light;/);
    expect(dark).toMatch(/^\[data-theme=dark\] \{\n {2}color-scheme: dark;/);
  });

  it('defines every semantic variable in both theme blocks', () => {
    for (const token of SEMANTIC_TOKENS) {
      expect(light).toContain(`--color-${token}:`);
      expect(dark).toContain(`--color-${token}:`);
    }
    expect(dark).toContain('--color-border: #FFFFFF1A;');
    expect(dark).toContain('--color-input: #FFFFFF26;');
  });

  it('defines a private badge background and text variable per family in both themes', () => {
    const staticBlock = css.slice(css.indexOf('@theme static {'), css.indexOf('}', css.indexOf('@theme static {')));
    for (const family of FAMILIES) {
      for (const [block, theme] of [
        [staticBlock, 'light'],
        [light, 'light'],
        [dark, 'dark'],
      ] as const) {
        expect(block).toContain(`--badge-${family}-bg: ${palette[family][BADGE_STEPS[theme].background]};`);
        expect(block).toContain(`--badge-${family}-fg: ${palette[family][BADGE_STEPS[theme].foreground]};`);
      }
    }
  });
});

describe('src/theme.css', () => {
  it('is up to date with the token data', () => {
    const file = fileURLToPath(new URL('../theme.css', import.meta.url));
    expect(readFileSync(file, 'utf8')).toBe(css);
  });
});

describe('renderStoryThemeCss', () => {
  const storyCss = renderStoryThemeCss(palette, themes);

  it('resets the story Tailwind color and radius scales before remapping them', () => {
    expect(storyCss).toContain('--color-*: initial;');
    expect(storyCss).toContain('--color-white: #FFFFFF;');
    expect(storyCss).toContain('--color-black: #000000;');
    expect(storyCss).toContain('--radius-*: initial;');
  });

  it('writes every palette step as a literal value', () => {
    for (const family of FAMILIES) {
      for (const step of STEPS) {
        expect(storyCss).toContain(`--color-${family}-${step}: ${palette[family][step]};`);
      }
    }
  });

  it('maps every semantic token onto the library variable', () => {
    for (const token of SEMANTIC_TOKENS) {
      expect(storyCss).toContain(`--color-${token}: var(--asu-${token});`);
    }
  });

  it('writes the radius and font tokens as literal values', () => {
    expect(storyCss).toContain('--radius-sm: 2px;');
    expect(storyCss).toContain('--radius-md: 4px;');
    expect(storyCss).toContain('--font-sans: "Inter Variable", "Inter", ui-sans-serif, system-ui, sans-serif;');
  });
});

const storyThemeFile = fileURLToPath(new URL('../../../storybook/.storybook/story-theme.css', import.meta.url));

describe('packages/storybook/.storybook/story-theme.css', () => {
  it('is up to date with the token data', () => {
    const file = storyThemeFile;
    expect(readFileSync(file, 'utf8')).toBe(renderStoryThemeCss(palette, themes));
  });
});
