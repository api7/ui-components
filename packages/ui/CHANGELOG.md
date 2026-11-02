# @api7/ui-components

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
