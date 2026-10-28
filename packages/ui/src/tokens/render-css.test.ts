import { BADGE_STEPS } from './contrast';
import { FAMILIES, palette, STEPS } from './palette';
import { renderStoryThemeCss, renderThemeCss } from './render-css';
import { SEMANTIC_TOKENS, themes } from './semantic';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const css = renderThemeCss(palette, themes);

describe('renderThemeCss', () => {
  it('replaces the default Tailwind palette with ours', () => {
    expect(css).toContain('--color-*: initial;');
    expect(css).toContain('--color-blue-600: #065FD4;');
    expect(css).toContain('--color-white: #FFFFFF;');
  });

  it('keeps palette variables static so consumers can use var()', () => {
    expect(css).toMatch(/@theme static \{[^}]*--color-gray-50:/);
  });

  it('maps semantic utilities to the asu-prefixed runtime variables', () => {
    expect(css).toContain('--color-primary: var(--asu-primary);');
    expect(css).toMatch(/:root, \[data-theme=light\] \{[^}]*--asu-primary: #065FD4;/);
  });

  it('overrides the radius scale', () => {
    expect(css).toContain('--radius-*: initial;');
    expect(css).toContain('--radius-sm: 2px;');
    expect(css).toContain('--radius-md: 4px;');
  });

  it('registers a nearest-ancestor dark variant', () => {
    expect(css).toContain(
      '@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *):not(:where([data-theme=dark] [data-theme=light], [data-theme=dark] [data-theme=light] *)));'
    );
  });

  it('emits the light block for the root and for [data-theme=light]', () => {
    expect(css).toMatch(/:root, \[data-theme=light\] \{\n {2}color-scheme: light;\n {2}--asu-background: #FFFFFF;/);
  });

  it('emits the dark block with its color scheme', () => {
    expect(css).toMatch(/\[data-theme=dark\] \{\n {2}color-scheme: dark;\n {2}--asu-background: #[0-9A-F]{6};/);
    expect(css).toMatch(/\[data-theme=dark\] \{[^}]*--asu-border: #FFFFFF1A;/);
    expect(css).toMatch(/\[data-theme=dark\] \{[^}]*--asu-input: #FFFFFF26;/);
  });

  it('defines a private badge background and text variable per family in both themes', () => {
    const light = css.slice(css.indexOf(':root, [data-theme=light] {'), css.indexOf('[data-theme=dark] {'));
    const dark = css.slice(css.indexOf('[data-theme=dark] {'), css.indexOf('@layer base'));
    for (const family of FAMILIES) {
      expect(light).toContain(`--badge-${family}-bg: ${palette[family][BADGE_STEPS.light.background]};`);
      expect(light).toContain(`--badge-${family}-fg: ${palette[family][BADGE_STEPS.light.foreground]};`);
      expect(dark).toContain(`--badge-${family}-bg: ${palette[family][BADGE_STEPS.dark.background]};`);
      expect(dark).toContain(`--badge-${family}-fg: ${palette[family][BADGE_STEPS.dark.foreground]};`);
    }
  });

  it('emits the dark block after the light block, since both match <html data-theme=dark> with equal specificity', () => {
    expect(css.indexOf(':root, [data-theme=light] {')).toBeGreaterThan(-1);
    expect(css.indexOf('[data-theme=dark] {')).toBeGreaterThan(css.indexOf(':root, [data-theme=light] {'));
  });

  it('defines every semantic variable in both blocks', () => {
    const light = css.slice(css.indexOf(':root, [data-theme=light] {'), css.indexOf('[data-theme=dark] {'));
    const dark = css.slice(css.indexOf('[data-theme=dark] {'), css.indexOf('@layer base'));
    for (const token of SEMANTIC_TOKENS) {
      expect(light).toContain(`--asu-${token}:`);
      expect(dark).toContain(`--asu-${token}:`);
    }
  });

  it('emits the base rules in @layer base, scoped to [data-slot], referencing theme tokens through --theme()', () => {
    expect(css).toContain('@layer base {');
    expect(css).not.toMatch(/(^|[}\s,])body\s*[,{]/);
    expect(css).toMatch(
      /:where\(\[data-slot\], \[data-slot\] \*\), :where\(\[data-slot\], \[data-slot\] \*\)::before, :where\(\[data-slot\], \[data-slot\] \*\)::after, :where\(\[data-slot\], \[data-slot\] \*\)::backdrop, :where\(\[data-slot\], \[data-slot\] \*\)::file-selector-button \{\n {4}border-color: --theme\(--color-border\);\n {2}\}/
    );
    expect(css).toMatch(
      /:where\(\[data-slot\]\):not\(:where\(\[data-slot\] \*\)\) \{[^}]*color: --theme\(--color-foreground\);/
    );
    expect(css).toMatch(
      /:where\(\[data-slot\]\):not\(:where\(\[data-slot\] \*\)\) \{[^}]*font-family: --theme\(--font-sans\);/
    );
    expect(css).toMatch(
      /:where\(\[data-slot\]\):not\(:where\(\[data-slot\] \*\)\) \{[^}]*font-size: --theme\(--text-sm\);/
    );
    expect(css).toMatch(
      /:where\(\[data-slot\]\):not\(:where\(\[data-slot\] \*\)\) \{[^}]*line-height: --theme\(--text-sm--line-height\);/
    );
    expect(css).not.toMatch(/background-color: --theme\(--color-background\);/);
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

  it('maps every palette step onto the library asu-prefixed variable', () => {
    for (const family of FAMILIES) {
      for (const step of STEPS) {
        expect(storyCss).toContain(`--color-${family}-${step}: var(--asu-color-${family}-${step});`);
      }
    }
  });

  it('maps every semantic token onto the library asu-prefixed variable', () => {
    for (const token of SEMANTIC_TOKENS) {
      expect(storyCss).toContain(`--color-${token}: var(--asu-${token});`);
    }
  });

  it('maps radius and font tokens onto the library asu-prefixed variables', () => {
    expect(storyCss).toContain('--radius-sm: var(--asu-radius-sm);');
    expect(storyCss).toContain('--radius-md: var(--asu-radius-md);');
    expect(storyCss).toContain('--font-sans: var(--asu-font-sans);');
  });
});

const storyThemeFile = fileURLToPath(new URL('../../../storybook/.storybook/story-theme.css', import.meta.url));

describe('packages/storybook/.storybook/story-theme.css', () => {
  it('is up to date with the token data', () => {
    const file = storyThemeFile;
    expect(readFileSync(file, 'utf8')).toBe(renderStoryThemeCss(palette, themes));
  });
});
