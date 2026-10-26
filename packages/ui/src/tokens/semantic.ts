import type { Family, Palette, Step } from './palette';
import { palette as defaultPalette } from './palette';

type OpaqueRef = 'white' | 'black' | `${Family}-${Step}`;

// A palette reference, optionally with an opacity percentage (`gray-800/45`).
export type ColorRef = OpaqueRef | `${OpaqueRef}/${number}`;

export const SEMANTIC_TOKENS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-hover',
  'primary-foreground',
  'primary-text',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'destructive-hover',
  'destructive-foreground',
  'destructive-text',
  'destructive-subtle',
  'success',
  'success-foreground',
  'success-subtle',
  'warning',
  'warning-foreground',
  'warning-subtle',
  'info',
  'info-foreground',
  'info-subtle',
  'border',
  'input',
  'ring',
  'tooltip',
  'tooltip-foreground',
  'table-header',
  'secondary-hover',
  'accent-hover',
  'accent-selected',
  'overlay',
  'sidebar-accent',
  'sidebar-indicator',
] as const;

export type SemanticToken = (typeof SEMANTIC_TOKENS)[number];
export type SemanticMap = Record<SemanticToken, ColorRef>;

const light: SemanticMap = {
  background: 'white',
  foreground: 'gray-800',
  card: 'white',
  'card-foreground': 'gray-800',
  popover: 'white',
  'popover-foreground': 'gray-800',
  primary: 'blue-600',
  'primary-hover': 'blue-700',
  'primary-foreground': 'white',
  // Text and icons in the brand color. Equal to the fill in light, lighter than it in dark.
  'primary-text': 'blue-600',
  secondary: 'gray-100',
  'secondary-foreground': 'gray-800',
  muted: 'gray-100',
  'muted-foreground': 'gray-600',
  accent: 'gray-100',
  'accent-foreground': 'gray-800',
  destructive: 'red-600',
  'destructive-hover': 'red-700',
  'destructive-foreground': 'white',
  'destructive-text': 'red-600',
  'destructive-subtle': 'red-50',
  success: 'green-600',
  'success-foreground': 'green-700',
  'success-subtle': 'green-50',
  warning: 'orange-600',
  'warning-foreground': 'orange-700',
  'warning-subtle': 'orange-50',
  info: 'blue-600',
  'info-foreground': 'blue-700',
  'info-subtle': 'blue-50',
  border: 'gray-200',
  // Legacy console control border. It stays below the WCAG 1.4.11 3:1 non-text minimum on white
  // to match the legacy look; controls also darken their border on hover and show a focus ring.
  input: 'gray-300',
  ring: 'blue-600',
  tooltip: 'slate-800',
  'tooltip-foreground': 'white',
  'table-header': 'slate-50',
  'secondary-hover': 'gray-200',
  'accent-hover': 'gray-200',
  // Only carries foreground text (selected list options render `foreground` plus a
  // check icon, never muted-foreground, primary, or warning-foreground).
  'accent-selected': 'gray-300',
  // Legacy modal mask: rgba(44, 44, 44, 0.45).
  overlay: 'gray-800/45',
  // Legacy sidebar hover and selected row background (#EFF1F5); gray-200 is the closest
  // existing step.
  'sidebar-accent': 'gray-200',
  // Legacy sidebar selected row indicator bar (#E53E3E); red-400 is the closest existing
  // step.
  'sidebar-indicator': 'red-400',
};

// Dark mirrors the structure of light: the page, cards and popups share one surface, and the
// secondary, muted and accent fills sit one step above it, so a highlighted menu item or a
// secondary button still reads against the surface under it. Hovers go one step higher. Accent
// colors move to lighter palette steps so they stay readable on those surfaces, and their
// foregrounds flip to the darkest gray. Borders and control outlines are translucent white so
// they adapt to whichever surface they sit on.
const dark: SemanticMap = {
  background: 'gray-950',
  foreground: 'gray-100',
  card: 'gray-950',
  'card-foreground': 'gray-100',
  popover: 'gray-950',
  'popover-foreground': 'gray-100',
  primary: 'blue-600',
  'primary-hover': 'blue-700',
  'primary-foreground': 'white',
  'primary-text': 'blue-400',
  secondary: 'gray-900',
  'secondary-foreground': 'gray-100',
  muted: 'gray-900',
  'muted-foreground': 'gray-400',
  accent: 'gray-900',
  'accent-foreground': 'gray-100',
  destructive: 'red-600',
  'destructive-hover': 'red-700',
  'destructive-foreground': 'white',
  'destructive-text': 'red-300',
  'destructive-subtle': 'red-800',
  success: 'green-500',
  'success-foreground': 'green-300',
  'success-subtle': 'green-800',
  warning: 'orange-500',
  'warning-foreground': 'orange-300',
  'warning-subtle': 'orange-800',
  info: 'blue-400',
  'info-foreground': 'blue-300',
  'info-subtle': 'blue-800',
  border: 'white/10',
  input: 'white/15',
  ring: 'blue-400',
  // Inverted against the page so the tooltip stays distinguishable from a dark surface.
  tooltip: 'slate-100',
  'tooltip-foreground': 'slate-950',
  'table-header': 'slate-900',
  'secondary-hover': 'gray-800',
  'accent-hover': 'gray-800',
  // Only carries foreground text, same as in the light theme.
  'accent-selected': 'gray-700',
  overlay: 'black/60',
  'sidebar-accent': 'gray-800',
  'sidebar-indicator': 'red-400',
};

export const themes: { light: SemanticMap; dark: SemanticMap } = { light, dark };

export function resolveRef(ref: ColorRef, p: Palette = defaultPalette): string {
  const slash = ref.indexOf('/');
  if (slash !== -1) {
    const opacity = Number(ref.slice(slash + 1));
    if (!Number.isInteger(opacity) || opacity < 0 || opacity > 100) {
      throw new Error(`Invalid opacity in color reference: ${ref}`);
    }
    const alpha = Math.round((opacity / 100) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
    return `${resolveRef(ref.slice(0, slash) as OpaqueRef, p)}${alpha}`;
  }
  if (ref === 'white') return '#FFFFFF';
  if (ref === 'black') return '#000000';
  const separator = ref.lastIndexOf('-');
  const family = ref.slice(0, separator) as Family;
  const step = Number(ref.slice(separator + 1)) as Step;
  const hex = p[family]?.[step];
  if (!hex) throw new Error(`Unknown color reference: ${ref}`);
  return hex;
}
