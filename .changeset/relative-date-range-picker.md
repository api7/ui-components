---
'@api7/ui-components': minor
---

feat: add RelativeDateRangePicker, a date range picker whose ends can be relative (`now`, `now-5m`) or a moment, with quick ranges, a calendar and fields to type in. A range kept as text moves with the clock, so `resolveRelativeDateRange` turns it into seconds at the moment of every request. The text format and the arithmetic are exported as `parseRelativeTime`, `normalizeRelativeTime`, `resolveRelativeDateRange` and `describeRelativeDateRange`, which say their errors and ranges in the locale of the `messages` they are given, in English by default.
