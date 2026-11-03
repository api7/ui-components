'use client';

import {
  describeRelativeDateRange,
  normalizeRelativeTime,
  parseRelativeTime,
  resolveRelativeDateRange,
  type RelativeDateRangeValue,
} from './relative-date-range';
import { Button } from '@/components/button/button';
import { Calendar } from '@/components/calendar/calendar';
import { InputGroup, InputGroupAddon } from '@/components/input-group/input-group';
import { Input } from '@/components/input/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/popover/popover';
import { useMessages } from '@/config/config-provider';
import { CalendarIcon, SearchIcon, XIcon } from 'lucide-react';
import { useState } from 'react';

/** A quick range: its label and the two ends it fills in. */
export type RelativeDateRangePreset = RelativeDateRangeValue & { label: string };

// How many years back the month and year dropdowns of the calendar reach.
const CALENDAR_YEARS = 5;

const pad = (n: number) => String(n).padStart(2, '0');
// A moment as the text that is typed in a field, in the zone of the browser.
const localText = (seconds: number) => {
  const d = new Date(seconds * 1000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};
const zoneName = () => new Intl.DateTimeFormat().resolvedOptions().timeZone;
const zoneOffset = () => {
  const minutes = -new Date().getTimezoneOffset();
  const sign = minutes < 0 ? '-' : '+';
  return `UTC${sign}${pad(Math.floor(Math.abs(minutes) / 60))}:${pad(Math.abs(minutes) % 60)}`;
};

// The text of an end as it is typed: a moment is shown in the zone of the browser, now and its offsets as they are.
const typed = (end: string) => {
  const read = parseRelativeTime(end);
  return 'error' in read || read.kind === 'now' ? end : localText(read.seconds);
};

export type RelativeDateRangePickerProps = {
  value: RelativeDateRangeValue;
  onChange: (value: RelativeDateRangeValue) => void;
  presets: readonly RelativeDateRangePreset[];
  // The longest range that can be chosen.
  maxSpanSeconds: number;
  // The moment a range is checked against, which is now.
  now: () => number;
  className?: string;
};

type End = 'start' | 'end';

// A range of time whose ends can be relative. Each end is `now`, an offset before now (`now-5m`) or a moment, and a range kept this
// way moves with the clock: the code that asks for the numbers puts the moment of the request in place of now, see `resolveRelativeDateRange`.
// The quick ranges only fill the two ends. A choice is applied only when the range it makes can be asked, and the reason is shown
// when it cannot. The layout and the sizes are those of the library's date range picker.
export function RelativeDateRangePicker({
  value,
  onChange,
  presets,
  maxSpanSeconds,
  now,
  className,
}: RelativeDateRangePickerProps) {
  const t = useMessages().relativeDateRangePicker;
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(value.from);
  const [to, setTo] = useState(value.to);
  const [problem, setProblem] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  // The first day pressed in the calendar, waiting for the second one that makes the range.
  const [anchor, setAnchor] = useState<Date | null>(null);
  const [query, setQuery] = useState('');

  const apply = (range: RelativeDateRangeValue) => {
    const resolved = resolveRelativeDateRange(range, now(), maxSpanSeconds, t);
    if ('error' in resolved) {
      setProblem(resolved.error);
      return;
    }
    onChange({ from: normalizeRelativeTime(range.from) as string, to: normalizeRelativeTime(range.to) as string });
    setOpen(false);
  };
  const show = (next: boolean) => {
    if (next) {
      setFrom(typed(value.from));
      setTo(typed(value.to));
      setProblem(null);
      setCalendarOpen(false);
      setAnchor(null);
      setQuery('');
    }
    setOpen(next);
  };
  const edit = (end: End, text: string) => {
    (end === 'start' ? setFrom : setTo)(text);
    setProblem(null);
  };
  // The day an end falls on, for the calendar to mark. An end that is relative falls on the day it resolves to now.
  const day = (text: string) => {
    const read = parseRelativeTime(text);
    if ('error' in read) return undefined;
    return new Date((read.kind === 'now' ? now() - read.offsetSeconds : read.seconds) * 1000);
  };
  // An end that is a moment keeps its clock when another day is picked for it, so a time that was typed is not lost.
  // Any other end takes the start of the day (From) or the end of it (To), and an end of the day still to come is now.
  const onDay = (end: End, date: Date) => {
    const text = end === 'start' ? from : to;
    const read = parseRelativeTime(text);
    const clock = 'error' in read || read.kind !== 'absolute' ? null : new Date(read.seconds * 1000);
    const edge = new Date(date);
    const [h, m, sec] = clock
      ? [clock.getHours(), clock.getMinutes(), clock.getSeconds()]
      : end === 'start'
        ? [0, 0, 0]
        : [23, 59, 59];
    edge.setHours(h, m, sec, 0);
    return end === 'end' && edge.getTime() / 1000 > now() ? 'now' : localText(edge.getTime() / 1000);
  };
  const pickDay = (date: Date) => {
    const [first, last] =
      anchor && anchor.getTime() < date.getTime() ? [anchor, date] : anchor ? [date, anchor] : [date, date];
    setFrom(onDay('start', first));
    setTo(onDay('end', last));
    setProblem(null);
    setAnchor(anchor ? null : date);
  };
  const shown = presets.filter((preset) => preset.label.toLowerCase().includes(query.trim().toLowerCase()));
  const current = { from: normalizeRelativeTime(value.from), to: normalizeRelativeTime(value.to) };
  const field = (end: End, label: string) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`relative-date-range-${end}`} className="text-sm text-muted-foreground">
        {label}
      </label>
      <InputGroup>
        <Input
          id={`relative-date-range-${end}`}
          aria-label={label}
          value={end === 'start' ? from : to}
          placeholder={end === 'start' ? 'now-5m' : 'now'}
          onValueChange={(text) => edit(end, text)}
        />
        <InputGroupAddon>
          <Button
            variant="ghost"
            size="icon"
            aria-label={calendarOpen ? t.closeCalendarFor({ label }) : t.openCalendarFor({ label })}
            aria-expanded={calendarOpen}
            onClick={() => setCalendarOpen(!calendarOpen)}
          >
            <CalendarIcon aria-hidden className="size-4" />
          </Button>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
  return (
    <Popover open={open} onOpenChange={show}>
      <PopoverTrigger render={<Button variant="outline" className={className} />}>
        <CalendarIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        {describeRelativeDateRange(value, localText, t)}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto">
        <div className="flex flex-wrap gap-3">
          {calendarOpen && (
            <div className="flex shrink-0 flex-col gap-2 border-r border-border pr-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{t.calendar}</p>
                <Button variant="ghost" size="icon" aria-label={t.closeCalendar} onClick={() => setCalendarOpen(false)}>
                  <XIcon aria-hidden className="size-4" />
                </Button>
              </div>
              <Calendar
                mode="range"
                selected={{ from: day(from), to: day(to) }}
                onDayClick={pickDay}
                disabled={{ after: new Date(now() * 1000) }}
                defaultMonth={day(to)}
                captionLayout="dropdown"
                startMonth={new Date(new Date(now() * 1000).getFullYear() - CALENDAR_YEARS, 0)}
                endMonth={new Date(now() * 1000)}
                classNames={{ caption_label: '[&_svg]:hidden' }}
              />
            </div>
          )}
          <div className="flex w-72 shrink-0 flex-col gap-3">
            <p className="text-sm font-medium">{t.absolute}</p>
            {field('start', t.from)}
            {field('end', t.to)}
            {problem && (
              <p role="alert" className="text-sm text-destructive">
                {problem}
              </p>
            )}
            <Button className="self-start" onClick={() => apply({ from, to })}>
              {t.apply}
            </Button>
          </div>
          <div className="flex w-56 shrink-0 flex-col gap-2 border-l border-border pl-3">
            <InputGroup>
              <InputGroupAddon>
                <SearchIcon aria-hidden className="size-4" />
              </InputGroupAddon>
              <Input aria-label={t.search} placeholder={t.search} value={query} onValueChange={setQuery} />
            </InputGroup>
            <ul aria-label={t.presets} className="flex max-h-64 flex-col gap-1 overflow-y-auto">
              {shown.map((preset) => {
                const selected =
                  current.from === normalizeRelativeTime(preset.from) &&
                  current.to === normalizeRelativeTime(preset.to);
                return (
                  <li key={preset.label}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => apply(preset)}
                      className={`h-8 w-full rounded-sm px-3 text-left text-sm whitespace-nowrap outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/40 ${selected ? 'bg-accent font-medium text-primary-text' : 'text-foreground'}`}
                    >
                      {preset.label}
                    </button>
                  </li>
                );
              })}
              {shown.length === 0 && <li className="px-3 py-2 text-sm text-muted-foreground">{t.none}</li>}
            </ul>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3 text-xs text-muted-foreground">
          <span>
            {t.browserTime} <span className="ml-1">{zoneName()}</span>
          </span>
          <span className="rounded-sm bg-muted px-2 py-1">{zoneOffset()}</span>
        </div>
      </PopoverContent>
    </Popover>
  );
}
