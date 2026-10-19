import { describe, expect, it } from 'vitest';
import { AA, SURFACE_TOKENS, TEXT_TOKENS, badgePairs, semanticPairs } from './contrast';
import { FAMILIES } from './palette';
import { SEMANTIC_TOKENS, resolveRef, themes } from './semantic';

describe('semantic tokens', () => {
  it('defines every token for the light theme', () => {
    expect(Object.keys(themes.light).sort()).toEqual([...SEMANTIC_TOKENS].sort());
  });

  it('resolves every reference to a palette color', () => {
    for (const ref of Object.values(themes.light)) expect(resolveRef(ref)).toMatch(/^#[0-9A-F]{6}([0-9A-F]{2})?$/);
  });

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

describe('contrast', () => {
  it.each(semanticPairs(themes.light).map((p) => [p.name, p] as const))(
    'semantic pair %s meets WCAG AA',
    (_name, pair) => {
      expect(pair.ratio).toBeGreaterThanOrEqual(AA);
    },
  );

  it('checks every TEXT token against every SURFACE token', () => {
    const names = new Set(semanticPairs(themes.light).map((p) => p.name));
    for (const text of TEXT_TOKENS) {
      for (const surface of SURFACE_TOKENS) {
        expect(names.has(`${text} on ${surface}`)).toBe(true);
      }
    }
  });

  it('checks one badge pair per family', () => {
    expect(badgePairs().map((p) => p.name)).toEqual(FAMILIES.map((f) => `badge ${f}`));
  });

  it.each(badgePairs().map((p) => [p.name, p] as const))('%s meets WCAG AA', (_name, pair) => {
    expect(pair.ratio).toBeGreaterThanOrEqual(AA);
  });
});
