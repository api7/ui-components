---
'@api7/ui-components': minor
---

feat(ui): list the DateRangePicker presets inside the popover, beside the calendar, and close the popover when one is chosen. `presets` now takes only an array of `{ label, getRange }`: the `true` shortcut and the built-in labels in `messages.datePicker.presets` are removed. `className` now applies to the trigger, like DatePicker.
