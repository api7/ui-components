import type { Palette, Step } from './palette';
import { FAMILIES, palette as defaultPalette } from './palette';
import type { SemanticMap, SemanticToken } from './semantic';
import { resolveRef } from './semantic';
import { wcagContrast } from 'culori';

export const AA = 4.5;

export interface ContrastPair {
  name: string;
  foreground: string;
  background: string;
  ratio: number;
}

// Tokens components render as text, icons, or other foreground marks.
export const TEXT_TOKENS: readonly SemanticToken[] = [
  'foreground',
  'card-foreground',
  'popover-foreground',
  'secondary-foreground',
  'muted-foreground',
  'accent-foreground',
  'primary-text',
  'destructive-text',
  'success-foreground',
  'warning-foreground',
  'info-foreground',
];

// Tokens components render as a surface behind text or icons.
export const SURFACE_TOKENS: readonly SemanticToken[] = [
  'background',
  'card',
  'popover',
  'secondary',
  'muted',
  'accent',
  'table-header',
  'secondary-hover',
  'accent-hover',
];

// Pairs where a token's own foreground, or a hover or subtle variant of it,
// sits on top of it. These backgrounds are not in SURFACE_TOKENS, so they do
// not overlap with the TEXT x SURFACE matrix below.
const ON_COLOR_PAIRS: ReadonlyArray<readonly [fg: SemanticToken, bg: SemanticToken]> = [
  ['primary-foreground', 'primary'],
  ['primary-foreground', 'primary-hover'],
  ['destructive-foreground', 'destructive'],
  ['destructive-foreground', 'destructive-hover'],
  ['destructive-text', 'destructive-subtle'],
  ['success-foreground', 'success-subtle'],
  ['warning-foreground', 'warning-subtle'],
  ['info-foreground', 'info-subtle'],
  ['tooltip-foreground', 'tooltip'],
  ['foreground', 'info-subtle'],
  ['foreground', 'success-subtle'],
  ['foreground', 'warning-subtle'],
  ['foreground', 'destructive-subtle'],
  // A selected list option renders only its label text (plus a check icon), never
  // muted-foreground, primary, or warning-foreground, so accent-selected is gated to
  // these two pairs instead of joining the general TEXT x SURFACE matrix.
  ['foreground', 'accent-selected'],
  ['accent-foreground', 'accent-selected'],
  ['foreground', 'sidebar-accent'],
];

function textSurfacePairs(): ReadonlyArray<readonly [fg: SemanticToken, bg: SemanticToken]> {
  return TEXT_TOKENS.flatMap((fg) => SURFACE_TOKENS.map((bg) => [fg, bg] as const));
}

// Every text-bearing combination components are allowed to use: all TEXT
// tokens on all SURFACE tokens, plus the on-color pairs above.
const SEMANTIC_PAIRS: ReadonlyArray<readonly [fg: SemanticToken, bg: SemanticToken]> = [
  ...textSurfacePairs(),
  ...ON_COLOR_PAIRS,
];

function pair(name: string, foreground: string, background: string): ContrastPair {
  return { name, foreground, background, ratio: wcagContrast(foreground, background) };
}

export function semanticPairs(map: SemanticMap): ContrastPair[] {
  return SEMANTIC_PAIRS.map(([fg, bg]) => pair(`${fg} on ${bg}`, resolveRef(map[fg]), resolveRef(map[bg])));
}

// Palette steps a Badge uses for its background and text. badge.tsx writes the matching classes in
// full so Tailwind can see them, and badge.test.tsx checks the rendered colors against these steps.
export const BADGE_STEPS: Record<'light' | 'dark', { background: Step; foreground: Step }> = {
  light: { background: 100, foreground: 700 },
  dark: { background: 700, foreground: 100 },
};

export function badgePairs(theme: 'light' | 'dark' = 'light', p: Palette = defaultPalette): ContrastPair[] {
  const { background, foreground } = BADGE_STEPS[theme];
  return FAMILIES.map((family) => pair(`badge ${family}`, p[family][foreground], p[family][background]));
}
