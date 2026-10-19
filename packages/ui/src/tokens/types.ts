export const STEPS = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
] as const;
export type Step = (typeof STEPS)[number];

export const FAMILIES = [
  'gray',
  'slate',
  'blue',
  'green',
  'red',
  'yellow',
  'orange',
  'cyan',
  'indigo',
  'purple',
  'pink',
] as const;
export type Family = (typeof FAMILIES)[number];

export type Anchors = Partial<Record<Step, string>>;
export type Palette = Record<Family, Record<Step, string>>;
