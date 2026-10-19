// Border, hover border, base color, corner radius, font size, invalid, and disabled state shared by
// every text-entry control surface: a leaf element like Input's `<input>`, or a compound
// control's outer wrapper like NumberField's group. `data-disabled`/`data-invalid` cover a
// wrapper that carries Base UI's data attributes instead of the native `disabled` attribute
// or `aria-invalid`.
export const controlSurface =
  'asu:w-full asu:min-w-0 asu:rounded-sm asu:border asu:border-input asu:bg-background asu:text-sm asu:text-foreground asu:transition-colors asu:outline-none asu:placeholder:text-muted-foreground asu:disabled:cursor-not-allowed asu:disabled:bg-muted asu:disabled:opacity-50 asu:data-disabled:cursor-not-allowed asu:data-disabled:bg-muted asu:data-disabled:opacity-50 asu:aria-invalid:border-destructive asu:data-invalid:border-destructive asu:not-disabled:not-data-disabled:not-aria-invalid:not-data-invalid:hover:border-primary-hover';

// Focus ring for a control whose own element receives focus, such as Input or Textarea.
export const controlFocus =
  'asu:focus-visible:border-ring asu:focus-visible:ring-2 asu:focus-visible:ring-ring/30 asu:aria-invalid:focus-visible:ring-destructive/30 asu:data-invalid:focus-visible:ring-destructive/30';

// Focus ring for a compound control whose focus lands on a nested element, so the ring is
// drawn by the wrapper reacting to :focus-within instead, such as NumberField's group
// wrapping its input and stepper buttons.
export const controlFocusWithin =
  'asu:focus-within:border-ring asu:focus-within:ring-2 asu:focus-within:ring-ring/30 asu:aria-invalid:focus-within:ring-destructive/30 asu:data-invalid:focus-within:ring-destructive/30';
