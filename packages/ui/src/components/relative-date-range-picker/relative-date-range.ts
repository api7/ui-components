import { enUS, type Messages } from '@/config/messages';

// The two ends of a date range as text, and how the text becomes a range at the moment a query is asked. An end is `now`, an offset
// before now (`now-5m`, with the units m, h, d and w), or a moment. A range that is kept as text moves with the clock: every time it
// is resolved, `now` is the moment of that request. The functions take the messages they say errors and ranges with, in English by
// default, and the picker gives them those of the locale it renders in.

export type RelativeDateRangeMessages = Messages['relativeDateRangePicker'];
export type RelativeDateRangeValue = { from: string; to: string };
export type ParsedRelativeTime = { kind: 'now'; offsetSeconds: number } | { kind: 'absolute'; seconds: number };

// A year below this is taken by the date functions of the language for one of the 1900s, so it would be read as a different time than
// the one written.
const MIN_YEAR = 1970;

const UNIT_SECONDS = { m: 60, h: 3600, d: 86_400, w: 604_800 } as const;
type Unit = keyof typeof UNIT_SECONDS;

// A moment that is this far after now is still taken for now, as the clock of a browser is never exactly the one of the service.
const FUTURE_SLACK_SECONDS = 60;

const NOW = /^now(?:\s*-\s*(\d+)\s*([mhdw]))?$/i;
const WITH_ZONE = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d))?(Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/i;
const LOCAL = /^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d)(?::(\d\d))?)?$/;

export function parseRelativeTime(
  text: string,
  messages: RelativeDateRangeMessages = enUS.relativeDateRangePicker
): ParsedRelativeTime | { error: string } {
  const fail = () => ({ error: messages.understood });
  const value = text.trim();
  const now = NOW.exec(value);
  if (now) {
    if (now[1] === undefined) return { kind: 'now', offsetSeconds: 0 };
    const count = Number(now[1]);
    return count > 0 ? { kind: 'now', offsetSeconds: count * UNIT_SECONDS[now[2].toLowerCase() as Unit] } : fail();
  }
  const zoned = WITH_ZONE.exec(value);
  if (zoned) {
    const [, y, mo, d, h, mi, s, zone] = zoned;
    if (Number(y) < MIN_YEAR) return fail();
    const calendar = Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(s ?? 0));
    const check = new Date(calendar);
    if (
      check.getUTCMonth() !== Number(mo) - 1 ||
      check.getUTCDate() !== Number(d) ||
      Number(h) > 23 ||
      Number(mi) > 59 ||
      Number(s ?? 0) > 59
    ) {
      return fail();
    }
    const shift =
      zone.toUpperCase() === 'Z'
        ? 0
        : (zone[0] === '-' ? -1 : 1) * (Number(zone.slice(1, 3)) * 60 + Number(zone.slice(4, 6))) * 60_000;
    return { kind: 'absolute', seconds: (calendar - shift) / 1000 };
  }
  const local = LOCAL.exec(value);
  if (local) {
    const [, y, mo, d, h = '0', mi = '0', s = '0'] = local;
    if (Number(y) < MIN_YEAR) return fail();
    const date = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(s));
    if (
      date.getMonth() !== Number(mo) - 1 ||
      date.getDate() !== Number(d) ||
      Number(h) > 23 ||
      Number(mi) > 59 ||
      Number(s) > 59
    ) {
      return fail();
    }
    return { kind: 'absolute', seconds: date.getTime() / 1000 };
  }
  return fail();
}

// The offset in the largest unit that holds it exactly.
function offsetText(seconds: number): string {
  const unit = (['w', 'd', 'h', 'm'] as const).find((one) => seconds % UNIT_SECONDS[one] === 0) as Unit;
  return `${seconds / UNIT_SECONDS[unit]}${unit}`;
}

const isoUtc = (seconds: number) => new Date(seconds * 1000).toISOString().replace('.000Z', 'Z');

// The one way an end is written down, so that equal ends are equal texts. A moment is kept in UTC and means the same moment in every
// zone, which a link needs.
export function normalizeRelativeTime(
  text: string,
  messages: RelativeDateRangeMessages = enUS.relativeDateRangePicker
): string | { error: string } {
  const read = parseRelativeTime(text, messages);
  if ('error' in read) return read;
  if (read.kind === 'now') return read.offsetSeconds === 0 ? 'now' : `now-${offsetText(read.offsetSeconds)}`;
  return isoUtc(read.seconds);
}

// The range as seconds, with `nowSeconds` in place of `now`, or the reason it cannot be asked for, for a person to read.
export function resolveRelativeDateRange(
  value: RelativeDateRangeValue,
  nowSeconds: number,
  maxSpanSeconds: number,
  messages: RelativeDateRangeMessages = enUS.relativeDateRangePicker
): { start: number; end: number } | { error: string } {
  const from = parseRelativeTime(value.from, messages);
  if ('error' in from) return { error: messages.endError({ label: messages.from, reason: from.error }) };
  const to = parseRelativeTime(value.to, messages);
  if ('error' in to) return { error: messages.endError({ label: messages.to, reason: to.error }) };
  const at = (time: ParsedRelativeTime) => (time.kind === 'now' ? nowSeconds - time.offsetSeconds : time.seconds);
  const start = at(from);
  const end = at(to);
  if (end > nowSeconds + FUTURE_SLACK_SECONDS) return { error: messages.future };
  if (end <= start) return { error: messages.endBeforeStart };
  if (end - start > maxSpanSeconds) return { error: messages.tooLong({ days: String(maxSpanSeconds / 86_400) }) };
  return { start, end };
}

// The words for a range on a button: "Last 5 minutes" for a range that ends now, and the two ends otherwise.
export function describeRelativeDateRange(
  value: RelativeDateRangeValue,
  formatMoment: (seconds: number) => string,
  messages: RelativeDateRangeMessages = enUS.relativeDateRangePicker
): string {
  const from = normalizeRelativeTime(value.from, messages);
  const to = normalizeRelativeTime(value.to, messages);
  if (typeof from === 'string' && typeof to === 'string' && to === 'now' && from.startsWith('now-')) {
    const text = offsetText((parseRelativeTime(from, messages) as { offsetSeconds: number }).offsetSeconds);
    return messages.last({ count: text.slice(0, -1), unit: text.slice(-1) as Unit });
  }
  const show = (end: string | { error: string }, original: string) => {
    if (typeof end !== 'string') return original;
    const read = parseRelativeTime(end, messages);
    return 'error' in read || read.kind === 'now' ? end : formatMoment(read.seconds);
  };
  return `${show(from, value.from)} ~ ${show(to, value.to)}`;
}
