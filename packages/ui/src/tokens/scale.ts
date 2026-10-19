import { type Oklch, clampChroma, formatHex, oklch, parse } from 'culori';
import type { Anchors, Family, Palette, Step } from './types';
import { STEPS } from './types';

// Lightness targets for steps outside the anchored range.
const LIGHTEST_MIN = 0.975;
const LIGHTEST_MAX = 0.995;
const DARKEST_MAX = 0.22;
const LIGHT_STEP_DELTA = 0.01;
const DARK_STEP_DELTA = 0.04;
// Tints lose chroma faster than shades.
const LIGHT_CHROMA_FACTOR = 0.35;
const DARK_CHROMA_FACTOR = 0.7;

interface Point {
  index: number;
  color: Oklch;
}

function toOklch(hex: string): Oklch {
  const color = oklch(parse(hex));
  if (!color) throw new Error(`Invalid color: ${hex}`);
  return { mode: 'oklch', l: color.l, c: color.c ?? 0, h: color.h ?? 0 };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpHue(a: number, b: number, t: number): number {
  const delta = ((b - a + 540) % 360) - 180;
  return (a + delta * t + 360) % 360;
}

function mix(from: Oklch, to: Oklch, t: number): Oklch {
  // An achromatic endpoint has no meaningful hue, so keep the other one.
  const h =
    from.c === 0
      ? to.h ?? 0
      : to.c === 0
      ? from.h ?? 0
      : lerpHue(from.h ?? 0, to.h ?? 0, t);
  return {
    mode: 'oklch',
    l: lerp(from.l, to.l, t),
    c: lerp(from.c, to.c, t),
    h,
  };
}

function toHex(color: Oklch): string {
  return formatHex(clampChroma(color, 'oklch', 'rgb')).toUpperCase();
}

export function buildScale(anchors: Anchors): Record<Step, string> {
  const points: Point[] = STEPS.flatMap((step, index) => {
    const hex = anchors[step];
    return hex ? [{ index, color: toOklch(hex) }] : [];
  });
  if (points.length === 0)
    throw new Error('A scale needs at least one anchor.');

  for (let i = 1; i < points.length; i++) {
    if (points[i].color.l >= points[i - 1].color.l) {
      const prev = STEPS[points[i - 1].index];
      const next = STEPS[points[i].index];
      throw new Error(
        `Anchor ${next} must be darker than anchor ${prev}, not lighter than it.`
      );
    }
  }

  const first = points[0];
  const last = points[points.length - 1];
  const lastIndex = STEPS.length - 1;
  const lightEnd: Point = {
    index: 0,
    color: {
      mode: 'oklch',
      l: Math.min(
        LIGHTEST_MAX,
        Math.max(LIGHTEST_MIN, first.color.l + LIGHT_STEP_DELTA * first.index)
      ),
      c: first.color.c * LIGHT_CHROMA_FACTOR,
      h: first.color.h,
    },
  };
  const darkEnd: Point = {
    index: lastIndex,
    color: {
      mode: 'oklch',
      l: Math.min(
        DARKEST_MAX,
        last.color.l - DARK_STEP_DELTA * (lastIndex - last.index)
      ),
      c: last.color.c * DARK_CHROMA_FACTOR,
      h: last.color.h,
    },
  };
  const knots = [
    ...(first.index > 0 ? [lightEnd] : []),
    ...points,
    ...(last.index < lastIndex ? [darkEnd] : []),
  ];

  const scale = {} as Record<Step, string>;
  STEPS.forEach((step, index) => {
    const anchor = anchors[step];
    if (anchor) {
      scale[step] = anchor.toUpperCase();
      return;
    }
    // findIndex returns -1 when index lands exactly on the last knot (the
    // darkest synthetic endpoint), since no later knot has a greater index.
    const found = knots.findIndex((k) => k.index > index);
    const upper = found === -1 ? knots.length - 1 : found;
    const a = knots[upper - 1];
    const b = knots[upper];
    scale[step] = toHex(
      mix(a.color, b.color, (index - a.index) / (b.index - a.index))
    );
  });
  return scale;
}

export function buildPalette(anchors: Record<Family, Anchors>): Palette {
  return Object.fromEntries(
    Object.entries(anchors).map(([family, set]) => [family, buildScale(set)])
  ) as Palette;
}
