---
'@api7/ui-components': patch
---

Make the visible text part of the accessible name of four kinds of buttons, as WCAG 2.5.3 requires and axe-core 4.14 checks. `Calendar` day buttons are now named with the plain day number ("Tuesday, September 1, 2026" instead of "Tuesday, September 1st, 2026"), keeping the locale's today and selected wording, and an application can still replace the name through the `labels.labelDayButton` prop. `Pagination` page buttons carry the number as shown ("Page 1000" instead of "Page 1,000"). The `FileUpload`, `DatePicker` and `DateRangePicker` triggers inside a field are named with the field label followed by their visible text ("Certificate Select file", "Start date 2026-09-15"), so the name of a date trigger changes with its value, and an `aria-labelledby` passed through `FileUpload`'s `triggerProps` replaces that name. Tests or tools that look these buttons up by their old accessible name need the new one.
