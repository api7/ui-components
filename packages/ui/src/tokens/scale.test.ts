import type { Color } from 'culori';
import { oklch, parse, rgb } from 'culori';
import { describe, expect, it } from 'vitest';
import { ANCHORS, FAMILIES, STEPS, palette } from './palette';
import { buildScale } from './scale';

function parseColor(hex: string): Color {
  const color = parse(hex);
  if (!color) throw new Error(`invalid color: ${hex}`);
  return color;
}

const lightness = (hex: string) => oklch(parseColor(hex)).l;

describe('buildScale', () => {
  it('returns all 11 steps as uppercase hex', () => {
    const scale = buildScale({ 500: '#808080' });
    expect(Object.keys(scale).map(Number)).toEqual([...STEPS]);
    for (const hex of Object.values(scale))
      expect(hex).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('keeps anchors exactly', () => {
    const scale = buildScale({ 100: '#d6eaff', 600: '#065FD4' });
    expect(scale[100]).toBe('#D6EAFF');
    expect(scale[600]).toBe('#065FD4');
  });

  it('interpolates between anchors in lightness order', () => {
    const scale = buildScale({ 100: '#E1FAE5', 700: '#11701F' });
    const l = STEPS.map((s) => lightness(scale[s]));
    for (let i = 1; i < l.length; i++) expect(l[i]).toBeLessThan(l[i - 1]);
  });

  it('extrapolates below the lightest and above the darkest anchor', () => {
    const scale = buildScale({ 400: '#808080' });
    expect(lightness(scale[50])).toBeGreaterThan(0.95);
    expect(lightness(scale[950])).toBeLessThan(0.3);
  });

  it('throws on an empty anchor set', () => {
    expect(() => buildScale({})).toThrow(/at least one anchor/);
  });

  it('throws when anchors are not ordered from light to dark', () => {
    expect(() => buildScale({ 100: '#111111', 700: '#EEEEEE' })).toThrow(
      /lighter than/
    );
  });
});

describe('palette', () => {
  it.each(FAMILIES)('%s keeps every legacy anchor', (family) => {
    for (const [step, hex] of Object.entries(ANCHORS[family])) {
      expect(
        palette[family][Number(step) as keyof (typeof palette)[typeof family]]
      ).toBe(hex.toUpperCase());
    }
  });

  it.each(FAMILIES)('%s is strictly darker at every step', (family) => {
    const l = STEPS.map((s) => lightness(palette[family][s]));
    for (let i = 1; i < l.length; i++) expect(l[i]).toBeLessThan(l[i - 1]);
  });

  it.each(FAMILIES)('%s stays inside the sRGB gamut', (family) => {
    for (const s of STEPS) {
      const c = rgb(parseColor(palette[family][s]));
      for (const ch of [c.r, c.g, c.b]) {
        expect(ch).toBeGreaterThanOrEqual(0);
        expect(ch).toBeLessThanOrEqual(1);
      }
    }
  });
});
