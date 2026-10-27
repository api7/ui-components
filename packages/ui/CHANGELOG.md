# @api7/ui-components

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
