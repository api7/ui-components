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

  it('mirrors the light steps in dark so the fill is bright and the text pale', () => {
    expect(BADGE_STEPS.dark).toEqual({ background: 700, foreground: 100 });
  });
});

// `primary` and `destructive` are fills with their own foreground. Text and icons in those colors use
// the `-text` tokens, which can differ from the fill when a dark surface needs a lighter color.
describe('fill and text roles', () => {
  it('checks the text tokens against every surface, not the fills', () => {
    expect(TEXT_TOKENS).toContain('primary-text');
    expect(TEXT_TOKENS).toContain('destructive-text');
    expect(TEXT_TOKENS).not.toContain('primary');
    expect(TEXT_TOKENS).not.toContain('destructive');
  });

  it('keeps the light text colors equal to the light fills', () => {
    expect(themes.light['primary-text']).toBe(themes.light.primary);
    expect(themes.light['destructive-text']).toBe(themes.light.destructive);
  });

  it('keeps the brand fills with white text in dark', () => {
    expect(themes.dark.primary).toBe('blue-600');
    expect(themes.dark['primary-foreground']).toBe('white');
    expect(themes.dark.destructive).toBe('red-600');
    expect(themes.dark['destructive-foreground']).toBe('white');
  });

  it('lightens the dark text colors until they read on a dark surface', () => {
    expect(themes.dark['primary-text']).toBe('blue-400');
    expect(themes.dark['destructive-text']).toBe('red-300');
  });
});

describe('dark status fills', () => {
  it.each(['info', 'success', 'warning', 'destructive'] as const)('%s-subtle uses the 800 step', (name) => {
    const family = { info: 'blue', success: 'green', warning: 'orange', destructive: 'red' }[name];
    expect(themes.dark[`${name}-subtle`]).toBe(`${family}-800`);
  });
});
