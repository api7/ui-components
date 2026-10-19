import { buildPalette } from './scale';
import type { Anchors, Family, Palette } from './types';

export { FAMILIES, STEPS } from './types';
export type { Anchors, Family, Palette, Step } from './types';

// Hex values taken from the legacy console theme. Steps without an anchor are
// interpolated in OKLCH by buildScale.
export const ANCHORS: Record<Family, Anchors> = {
  gray: {
    50: '#FCFCFC',
    100: '#F7F7F7',
    200: '#F0F0F0',
    300: '#E0E0E0',
    400: '#C0C0C0',
    500: '#969696',
    600: '#686868',
    700: '#484848',
    800: '#2C2C2C',
    900: '#232323',
  },
  // Extended from the legacy GrayBlue family. Steps are placed by lightness:
  // 50 is the table header background, 200 the description divider, 800 the
  // tooltip background.
  slate: {
    50: '#F5F6FA',
    200: '#DFE3EC',
    400: '#A0ABC5',
    500: '#818EB1',
    700: '#44506F',
    800: '#3C4557',
  },
  // #065FD4 is the brand primary and #084BA4 its hover color. The legacy
  // #0A84FF series is replaced so the scale is centered on the real primary.
  blue: {
    50: '#ECF5FD',
    100: '#D6EAFF',
    600: '#065FD4',
    700: '#084BA4',
    800: '#043566',
  },
  green: {
    50: '#F7FFF9',
    100: '#E1FAE5',
    200: '#CBF5D1',
    300: '#95EDA3',
    400: '#60E074',
    500: '#32D74B',
    600: '#1FA333',
    700: '#11701F',
    800: '#074210',
    900: '#022408',
  },
  red: {
    50: '#FFF8F7',
    100: '#FFE2E0',
    200: '#FDA19D',
    300: '#FA7069',
    400: '#F84037',
    500: '#F80D05',
    600: '#C40A04',
    700: '#910601',
    800: '#5E0401',
    900: '#2B0100',
  },
  // Shifted one step darker than the legacy scale so that the 100/700 badge
  // pair matches the legacy label colors and passes WCAG AA.
  yellow: {
    100: '#FFF8D6',
    200: '#FFF0A3',
    300: '#FFE770',
    400: '#FFDF3D',
    500: '#CCAB08',
    600: '#998006',
    700: '#665202',
  },
  orange: {
    50: '#FFF9F0',
    100: '#FFEFD6',
    500: '#FF9F0A',
    600: '#CC7F08',
    700: '#995F06',
    800: '#664004',
  },
  cyan: { 100: '#D6F3FF', 700: '#1E6E8F', 800: '#0C445C' },
  indigo: { 100: '#E4E4F5', 500: '#5E5CE6', 700: '#201F99', 800: '#161466' },
  purple: { 100: '#F4E3FD', 700: '#65188C', 800: '#460766' },
  pink: { 100: '#FFE0ED', 700: '#991147', 800: '#800A39' },
};

export const palette: Palette = buildPalette(ANCHORS);
