// Shared look of a floating surface rendered in a Base UI portal, such as Popover or
// Menu. Select and Combobox dropdowns use listboxClassName instead: a plain white popup
// needs a 1px border to read against a white page, where the legacy Menu relied on shadow
// alone.
export const popupClassName =
  'asu:rounded-md asu:border asu:border-border asu:bg-popover asu:text-popover-foreground asu:shadow-md asu:outline-none';

// Dropdown panel for Select and Combobox. Scrolls once its options exceed the legacy
// console's 300px cap.
export const listboxClassName =
  'asu:max-h-[300px] asu:overflow-y-auto asu:rounded-sm asu:bg-muted asu:text-sm asu:shadow-md asu:dark:ring-1 asu:dark:ring-border';

// A single option row inside listboxClassName.
export const listItemClassName =
  'asu:flex asu:cursor-default asu:items-center asu:gap-2 asu:px-4 asu:py-2.5 asu:text-sm asu:outline-none asu:select-none asu:data-highlighted:bg-accent-hover asu:data-selected:bg-accent-selected asu:data-disabled:pointer-events-none asu:data-disabled:opacity-50';
