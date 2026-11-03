# Relative date range picker

`RelativeDateRangePicker` picks a date range whose ends can be relative, and the text format and the arithmetic behind it are exported beside it. It sits next to `DateRangePicker` (in `../date-picker`) and is a different kind of control: `DateRangePicker` holds two `Date` values, this holds two **texts** that keep their meaning as the clock moves.

Contents: [The format](#the-format) · [Resolving](#resolving) · [The picker](#the-picker) · [Messages](#messages) · [Tests](#tests)

## The format

An end is one of:

- `now`, or `now-<n><unit>` with the units `m`, `h`, `d`, `w` and a whole `n` of at least 1 (spaces and capitals are allowed, `now+5m` is not);
- a moment with a zone, `2026-10-01T00:00:00Z` or `2026-10-01T08:00:00+08:00`;
- a date and a clock without a zone (`2026-10-01 08:30[:15]`) or a date alone, **read in the zone of the browser**.

A year before 1970 is refused, because the date functions of the language read a year below 100 as one of the 1900s and the written time would change. `normalizeRelativeTime` writes an end in the one way: an offset in the largest unit that holds it exactly (`now-60m` is `now-1h`) and a moment in UTC. A range that is kept (a link, the state of a page) should hold normalized ends, so equal ends are equal texts and a moment means the same moment in every zone. Rounding such as `now/d` is not supported.

## Resolving

`resolveRelativeDateRange(value, nowSeconds, maxSpanSeconds, messages?)` puts `nowSeconds` in place of `now` and gives `{ start, end }` in seconds, or `{ error }` with a reason for a person: an end that cannot be read (with the label of the end in front), an end later than now (a minute of slack is allowed for the clock of a browser), an end that is not after the start, a span longer than the longest. **Resolve at the moment of every request**, never once. That is what makes `now-5m ~ now` mean the last five minutes each time, and a range with a moment and `now` can become too long as time passes, so a range that was fine when it was chosen can be refused later. `describeRelativeDateRange` gives the words for a button (`Last 5 minutes` for a range that ends now, the two ends otherwise).

## The picker

`RelativeDateRangePicker` takes a `value`, an `onChange`, the `presets` (each is two ends and a label), the longest span and a `now` function. It is a popover of up to three columns, laid out and sized as `DateRangePicker` is.

- The middle column is the absolute range: a `From` and a `To` field, each an `InputGroup` with a button that opens the calendar, and **Apply**. Apply is below the fields only, so it never reads as confirming the calendar.
- The calendar is a panel of its own on the left, closed until a calendar button opens it and closed by its own button. It selects a range: the first day pressed makes a range of that day, the second day makes the range between the two (the earlier one is the start). A moment already in a field keeps its clock when a day is picked for it, so a typed time is not lost. Any other end takes the start of the day (`From`) or the end of it (`To`), and the end of a day still to come is `now`. The month and the year in its caption are lists to choose from (five years back). The calendar stays open after the second day, because a clock may still be typed in the fields, and the range is applied only by **Apply**. The columns wrap when the viewport is too narrow for all three.
- The right column is the quick ranges with a search field. The preset equal to the value is marked. A preset applies at once and only fills the two ends.
- The footer names the zone of the browser and its offset from UTC, because the fields read and show moments in that zone.

**A choice is applied only when the range it makes can be resolved**, and the reason is shown under the fields otherwise. The text in the fields is a moment in the zone of the browser, and what `onChange` gets is normalized. The labels of the presets are the caller's, so the caller writes them in its own locale.

## Messages

The words of the picker, and the errors and the "Last 5 minutes" text the helper functions say, are `messages.relativeDateRangePicker` of `ConfigProvider` (`en-US` and `zh-CN` are built in). The helpers take the messages as their last argument and say them in English by default, so code outside the picker, such as a hook that resolves a range for a request, passes `useMessages().relativeDateRangePicker` when its errors are shown to a person in another locale.

## Tests

`relative-date-range.test.ts` pins the format, the normal form, every refusal and that `now` is the moment given, in English and in zh-CN. `relative-date-range-picker.test.tsx` covers a preset, the search among presets, the marked preset, typing, a moment, the calendar (open, close, the lists, two days making a range, the typed clock kept), the zone line, zh-CN, and every kind of refusal with its reason.
