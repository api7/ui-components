# @api7/ui-components

## 0.10.1

### Patch Changes

- 2f11886: Align single-row `ComboboxChips` height to `32px` (`h-8`) so multi-select comboboxes match sibling form controls.

## 0.10.0

### Minor Changes

- 7b9fa10: License the package under Apache-2.0. The published `package.json` now declares the license, and the tarball includes the `LICENSE` file.

### Patch Changes

- b9889d4: Open the Version Packages pull request with a GitHub App token instead of the default `GITHUB_TOKEN`, so the CI checks run on it without a manual approval. This changes the release workflow only, not the published code.

## 0.9.0

### Minor Changes

- 98929a9: Add six Toast positions (top/bottom combined with left/center/right) and typed slot props for per-type styling, element attributes, refs, swipe behavior and custom close controls. Localize the notification region through ConfigProvider while preserving existing message dictionaries and default Toast presentation.

  Expose TooltipContent positionerProps so composed tooltips can render above notification stacks without global CSS.

## 0.8.2

### Patch Changes

- 1791f87: Prevent Anchor resize loops around floating popups, omit the Cascader search hint row when its message is empty, and highlight YAML keys and Shell parameters and variables in CodeBlock.

## 0.8.1

### Patch Changes

- 98a9056: List RelativeDateRangePicker under Composites in Storybook.

## 0.8.0

### Minor Changes

- ad28620: Add composable Breadcrumb components with router link support, localized navigation labels and light and dark theme styling.
- a4e0b55: Extend Combobox with an optional loadItems callback for debounced remote search, paginated loading, request cancellation, and localized loading and retry states. Disabling the control cancels pending work, clears the loading status, and suppresses pagination actions while preserving loaded items and selection. Preserve existing local and externally controlled runtime behavior.

  `ComboboxProps` is now a union that keeps local and managed remote data sources mutually exclusive. Wrappers using `Omit<ComboboxProps, ...>` must apply `Omit` distributively to preserve the union, as shown in the Combobox guide. Direct prop forwarding and `Pick<ComboboxProps, 'items' | 'onValueChange'>` remain supported.

  The resolved message type returned by `useMessages()` now requires `combobox.loading`, `error`, `retry`, and `loadMore`. Code constructing a complete resolved dictionary must supply these fields or spread an existing resolved combobox section. Custom dictionaries typed as `Messages` or `MessagesOverride` can continue to omit them; `ConfigProvider` fills in the defaults.

- e06f2bd: Add Steps with horizontal and vertical layouts, status indicators, descriptions, custom icons and optional controlled step navigation. Include localized status descriptions and examples of composing a wizard with existing buttons and form fields.
- 363f023: Add custom DataTable filter panels and optional apply-on-close behavior, with shared selection, reset, and popup lifecycle callbacks. Existing option menus continue to apply immediately by default. Filter configuration accepts either `options` or `render`; wrappers extending `DataTableColumnFilter` as an interface should use a type intersection instead.
- cee49c2: Add FileUpload for controlled or uncontrolled file selection, file validation, removable file lists, custom previews and upload progress, with English and Chinese messages.
- d874c9a: Add Cascader for single hierarchical path selection, with optional intermediate selection, lazy children, loaded-path search, keyboard navigation, and localized loading and retry states.

  Support required selection and serialized path values in native and Base UI forms. Preserve browsing and cached children across equivalent option trees, and restore the selected path when a controlled popup reopens.

- ada8978: feat: add `hasNextPage` to Pagination for a list read by position, which has no total. It shows the current page, Previous, Next and the page size, and neither the range nor page numbers. `rowCount` and `hasNextPage` are mutually exclusive, `PaginationProps` stays the interface of the form with `rowCount` so it can still be extended, and `PaginationByPositionProps` is the new one.
- 4bab5b4: Add DataTable expandable detail rows with per-row eligibility, controlled or default expansion, localized keyboard controls, and support for pinned columns and grouped or hidden headers.
- c7b6df4: feat: add RelativeDateRangePicker, a date range picker whose ends can be relative (`now`, `now-5m`) or a moment, with quick ranges, a calendar and fields to type in. A range kept as text moves with the clock, so `resolveRelativeDateRange` turns it into seconds at the moment of every request. The text format and the arithmetic are exported as `parseRelativeTime`, `normalizeRelativeTime`, `resolveRelativeDateRange` and `describeRelativeDateRange`, which say their errors and ranges in the locale of the `messages` they are given, in English by default.
- 17f0266: Add DataTable column sizing and pinning with measured offsets and scroll-edge shadows, plus optional visually hidden headers for successive table groups. Hidden headers retain plain accessible column names, with `meta.accessibleLabel` for custom headers.
- 6427c95: Add Anchor navigation with nested links, scroll tracking, sticky and target offsets, custom scroll containers, and optional URL hash updates.
- 3c0f856: Add Code, CodeBlock and useClipboard with syntax highlighting, optional line numbers, wrapping and localized copy feedback.
- 4116a09: Add composable Collapsible components with controlled and uncontrolled state, keyboard activation, optional content persistence, and reduced-motion support.

### Patch Changes

- ad1f03a: Make the visible text part of the accessible name of four kinds of buttons, as WCAG 2.5.3 requires and axe-core 4.14 checks. `Calendar` day buttons are now named with the plain day number ("Tuesday, September 1, 2026" instead of "Tuesday, September 1st, 2026"), keeping the locale's today and selected wording, and an application can still replace the name through the `labels.labelDayButton` prop. `Pagination` page buttons carry the number as shown ("Page 1000" instead of "Page 1,000"). The `FileUpload`, `DatePicker` and `DateRangePicker` triggers inside a field are named with the field label followed by their visible text ("Certificate Select file", "Start date 2026-09-15"), so the name of a date trigger changes with its value, and an `aria-labelledby` passed through `FileUpload`'s `triggerProps` replaces that name. Tests or tools that look these buttons up by their old accessible name need the new one.

## 0.7.0

### Minor Changes

- 2713fa3: Add the shared 8px container radius token, exposed as `--radius-lg` and `rounded-lg`, while preserving the existing 2px and 4px control radii. Document the size in the Radius foundation and permit it in the component class policy.

## 0.6.0

### Minor Changes

- 2a5d524: feat: add LabeledField, the form row of FormItem without TanStack Form, so any form library can use it
- ce422a6: Expose positionerProps on MenuContent and MenuSubContent for alignment offsets, fixed positioning, and custom popup layer styles.

  Add keepMounted to menu content so stateful children and portalled dialogs can stay mounted after closing a menu.

- 9449f82: Add an optional PopoverArrow component that follows the trigger when viewport collision handling shifts or flips the popup.

## 0.5.0

### Minor Changes

- a4fdc38: feat: add DescriptionList for label/value pairs
- fa141dd: feat: add Progress
- 7cd5c89: feat: add Spinner
- ca1a56e: feat: style the components with the Tailwind CSS of the application. `@api7/ui-components/styles.css` and the `asu:` class prefix are removed with no alias. Import the package in the application's CSS after `tailwindcss` instead (`@import 'tailwindcss'; @import '@api7/ui-components';`). The application needs Tailwind CSS 4, which is now a peer dependency. The theme variables are Tailwind theme variables such as `--color-primary`, `--radius-md` and `--font-sans` instead of `--asu-*` variables, and the `DescriptionList` variable is `--description-list-label-width`. The library no longer resets the styles of the page, so the application sets the page text style on `body`. Popups (Popover, Menu, Select, Combobox, Tooltip) and the backdrops and content of Dialog and Drawer now carry `z-index: 50`, so they stay above ordinary application layers without an application setting.

### Patch Changes

- a4fdc38: test: verify Firefox compatibility

## 0.4.0

### Minor Changes

- 24ad2e6: feat: add an experimental dark theme. Set `data-theme="dark"` on `<html>` and every component, including popups, renders dark. `themes` from `@api7/ui-components/tokens` gains a `dark` map, and `badgePairs` now takes the theme as its first argument, so a palette passed first must move to the second. New `primary-text` and `destructive-text` tokens carry brand colored text, and Skeleton now pulses like the shadcn one.

### Patch Changes

- 21add12: test: verify Firefox compatibility
- ad21447: fix: align outline button border and focus ring

## 0.3.0

### Minor Changes

- 38ed88c: Move DateRangePicker presets into the popover

## 0.2.1

### Patch Changes

- d66ac53: fix(ui): keep the focus of a Button inside InputGroup the same as when it stands alone

## 0.2.0

### Minor Changes

- ede293e: feat(ui): add InputGroup and InputGroupAddon to join an input with a button or an addon, and a data-variant attribute on Button

## 0.1.1

### Patch Changes

- 5ed299c: docs(ui): rewrite the README as an installation and integration guide

## 0.1.0

### Minor Changes

- 3a75cee: feat(ui): first release
