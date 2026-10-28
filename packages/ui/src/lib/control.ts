// Border, hover border, base color, corner radius, font size, invalid, and disabled state shared by
// every text-entry control surface: a leaf element like Input's `<input>`, or a compound
// control's outer wrapper like NumberField's group. `data-disabled`/`data-invalid` cover a
// wrapper that carries Base UI's data attributes instead of the native `disabled` attribute
// or `aria-invalid`.
export const controlSurface =
  'w-full min-w-0 rounded-sm border border-input bg-background text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:opacity-50 aria-invalid:border-destructive data-invalid:border-destructive not-disabled:not-data-disabled:not-aria-invalid:not-data-invalid:hover:border-primary-hover';

// Focus ring for a control whose own element receives focus, such as Input or Textarea.
export const controlFocus =
  'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 aria-invalid:focus-visible:ring-destructive/40 data-invalid:focus-visible:ring-destructive/40';

// Focus ring for a compound control whose focus lands on a nested element, so the ring is
// drawn by the wrapper reacting to :focus-within instead, such as NumberField's group
// wrapping its input and stepper buttons.
export const controlFocusWithin =
  'focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40 aria-invalid:focus-within:ring-destructive/40 data-invalid:focus-within:ring-destructive/40';
