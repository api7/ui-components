// Stacking of a popup. Popups render into the body, outside the application, so they carry their
// own z-index to stay above the headers and panels of the application. A z-index above this one
// on an element of the application, or on its root, is isolated with `isolation: isolate` on the
// root, as the README says. Toast sits above it.
export const popupLayerClassName = 'z-50';

// Shared look of a floating surface rendered in a Base UI portal, such as Popover or
// Menu. Select and Combobox dropdowns use listboxClassName instead: a plain white popup
// needs a 1px border to read against a white page, where the legacy Menu relied on shadow
// alone.
export const popupClassName =
  'rounded-md border border-border bg-popover text-popover-foreground shadow-md outline-none';

// Dropdown panel for Select and Combobox. Scrolls once its options exceed the legacy
// console's 300px cap.
export const listboxClassName =
  'max-h-[300px] overflow-y-auto rounded-sm bg-muted text-sm shadow-md dark:ring-1 dark:ring-border';

// A single option row inside listboxClassName.
export const listItemClassName =
  'flex cursor-default items-center gap-2 px-4 py-2.5 text-sm outline-none select-none data-highlighted:bg-accent-hover data-selected:bg-accent-selected data-disabled:pointer-events-none data-disabled:opacity-50';
