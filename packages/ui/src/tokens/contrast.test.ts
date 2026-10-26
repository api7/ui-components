import { AA, BADGE_STEPS, SURFACE_TOKENS, TEXT_TOKENS, badgePairs, semanticPairs } from './contrast';
import { FAMILIES } from './palette';
import { SEMANTIC_TOKENS, type SemanticToken, resolveRef, themes } from './semantic';
import { describe, expect, it } from 'vitest';

const THEMES = ['light', 'dark'] as const;

describe('semantic tokens', () => {
  it('rejects unknown references', () => {
    // @ts-expect-error: testing a runtime guard with an invalid reference
    expect(() => resolveRef('teal-500')).toThrow(/Unknown color reference/);
  });

  it('appends the alpha channel for references with an opacity', () => {
    expect(resolveRef('gray-800/45')).toBe('#2C2C2C73');
    expect(() => resolveRef('gray-800/140')).toThrow(/Invalid opacity/);
  });

  it('pins the brand primary', () => {
    expect(resolveRef(themes.light.primary)).toBe('#065FD4');
  });
});

describe.each(THEMES)('%s theme tokens', (theme) => {
  it('defines every token', () => {
    expect(Object.keys(themes[theme]).sort()).toEqual([...SEMANTIC_TOKENS].sort());
  });

  it('resolves every reference to a palette color', () => {
    for (const ref of Object.values(themes[theme])) expect(resolveRef(ref)).toMatch(/^#[0-9A-F]{6}([0-9A-F]{2})?$/);
  });
});

describe('dark theme values', () => {
  it('uses translucent white for the control borders', () => {
    expect(resolveRef(themes.dark.border)).toBe('#FFFFFF1A');
    expect(resolveRef(themes.dark.input)).toBe('#FFFFFF26');
  });
});

describe.each(THEMES)('%s theme contrast', (theme) => {
  it.each(semanticPairs(themes[theme]).map((p) => [p.name, p] as const))(
    'semantic pair %s meets WCAG AA',
    (_name, pair) => {
      expect(pair.ratio).toBeGreaterThanOrEqual(AA);
    }
  );

  it('checks every TEXT token against every SURFACE token', () => {
    const names = new Set(semanticPairs(themes[theme]).map((p) => p.name));
    for (const text of TEXT_TOKENS) {
      for (const surface of SURFACE_TOKENS) {
        expect(names.has(`${text} on ${surface}`)).toBe(true);
      }
    }
  });

  it('checks one badge pair per family', () => {
    expect(badgePairs(theme).map((p) => p.name)).toEqual(FAMILIES.map((f) => `badge ${f}`));
  });

  it.each(badgePairs(theme).map((p) => [p.name, p] as const))('%s meets WCAG AA', (_name, pair) => {
    expect(pair.ratio).toBeGreaterThanOrEqual(AA);
  });
});

// A state or a nested surface only reads when it differs from the surface it sits on. The text
// contrast matrix cannot see this, so each pair that must differ is listed here.
const MUST_DIFFER: ReadonlyArray<readonly [SemanticToken, SemanticToken]> = [
  ['accent', 'popover'],
  ['accent', 'card'],
  ['accent', 'background'],
  ['secondary', 'card'],
  ['secondary', 'popover'],
  ['muted', 'card'],
  ['muted', 'popover'],
  ['secondary-hover', 'secondary'],
  ['accent-hover', 'accent'],
  ['accent-hover', 'muted'],
  ['accent-selected', 'accent-hover'],
  ['sidebar-accent', 'background'],
];

describe.each(THEMES)('%s theme surfaces', (theme) => {
  it.each(MUST_DIFFER)('%s differs from %s', (a, b) => {
    expect(resolveRef(themes[theme][a])).not.toBe(resolveRef(themes[theme][b]));
  });
});

describe('badge steps', () => {
  it('keeps the light steps the component has always used', () => {
    expect(BADGE_STEPS.light).toEqual({ background: 100, foreground: 700 });
  });
});
