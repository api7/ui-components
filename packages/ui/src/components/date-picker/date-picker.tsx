'use client';

import { Calendar, type CalendarProps } from '@/components/calendar/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/popover/popover';
import { useMessages } from '@/config/config-provider';
import type { Messages } from '@/config/messages';
import { cn } from '@/lib/cn';
import { controlFocus, controlSurface } from '@/lib/control';
import { Field as FieldPrimitive } from '@base-ui/react/field';
import { CalendarIcon } from 'lucide-react';
import { type FocusEventHandler, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { DateRange } from 'react-day-picker';

export type { DateRange } from 'react-day-picker';

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Locale-independent `YYYY-MM-DD` or `YYYY-MM-DD HH:mm:ss`, built from the Date's own parts. */
function defaultFormatDate(date: Date, showTime?: boolean): string {
  const datePart = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  if (!showTime) return datePart;
  return `${datePart} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function timeInputValue(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/** Copies the time-of-day of `time` onto `date`, keeping `date`'s year/month/day. */
function withTimeOf(date: Date, time: Date): Date {
  const next = new Date(date);
  next.setHours(time.getHours(), time.getMinutes(), time.getSeconds(), 0);
  return next;
}

/** Applies a `<input type="time" step="1">` value (`HH:mm:ss` or `HH:mm`) onto `date`, keeping its day. */
function withTimeString(date: Date, timeString: string): Date {
  const [hours = 0, minutes = 0, seconds = 0] = timeString.split(':').map(Number);
  // A cleared or partial native time input reports '' or non-numeric parts; keep the current time.
  if (!timeString || [hours, minutes, seconds].some(Number.isNaN)) return date;
  const next = new Date(date);
  next.setHours(hours, minutes, seconds, 0);
  return next;
}

function isSameRange(a: DateRange | undefined, b: DateRange | undefined): boolean {
  return a?.from?.getTime() === b?.from?.getTime() && a?.to?.getTime() === b?.to?.getTime();
}

const timeInputClassName = cn(controlSurface, controlFocus, 'asu:h-8 asu:w-full asu:px-3');

export interface DatePickerProps {
  /** Controlled value. Passing the `value` key at all makes the picker controlled, so `value={undefined}` clears it. */
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (value: Date | undefined) => void;
  /** Called when the calendar popover opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Called when the trigger loses focus. */
  onBlur?: FocusEventHandler<HTMLButtonElement>;
  placeholder?: string;
  disabled?: boolean;
  /** Adds a `<input type="time" step="1">` below the calendar and switches the display format to include `HH:mm:ss`. */
  showTime?: boolean;
  /** Overrides the display format; the default is locale-independent `YYYY-MM-DD[ HH:mm:ss]`. */
  formatDate?: (date: Date) => string;
  /** Extra props forwarded to the underlying single-selection Calendar (e.g. `disabled` dates, `captionLayout`). */
  calendarProps?: Omit<CalendarProps, 'mode' | 'selected' | 'onSelect'>;
  className?: string;
}

/** Popover trigger + single-selection Calendar, matching Input's control surface. */
function DatePicker(props: DatePickerProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    onOpenChange,
    onBlur,
    placeholder,
    disabled,
    showTime,
    formatDate,
    calendarProps,
    className,
  } = props;
  const messages = useMessages();
  const [uncontrolledValue, setUncontrolledValue] = useState<Date | undefined>(defaultValue);
  // Controlled means the `value` prop is present at all, not merely non-undefined: a parent that
  // passes value={undefined} is still controlling the field (to the empty state), not opting out.
  const isControlled = 'value' in props;
  const currentValue = isControlled ? value : uncontrolledValue;
  const format = formatDate ?? ((date: Date) => defaultFormatDate(date, showTime));

  const setValue = useCallback(
    (next: Date | undefined) => {
      if (!isControlled) setUncontrolledValue(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange]
  );

  const handleSelect = useCallback(
    (day: Date | undefined) => {
      // Only showTime keeps a time-of-day around to carry forward; otherwise every pick is start
      // of day, so a plain date pick from a range with a time-of-day is not silently timestamped.
      setValue(showTime && day && currentValue ? withTimeOf(day, currentValue) : day);
    },
    [currentValue, setValue, showTime]
  );

  const handleTimeChange = useCallback(
    (timeString: string) => {
      if (!currentValue) return;
      setValue(withTimeString(currentValue, timeString));
    },
    [currentValue, setValue]
  );

  const resolvedPlaceholder = placeholder ?? messages.datePicker.placeholder;

  return (
    <Popover onOpenChange={(open) => onOpenChange?.(open)}>
      <FieldPrimitive.Control
        disabled={disabled}
        render={
          <PopoverTrigger
            disabled={disabled}
            onBlur={onBlur}
            className={cn(
              controlSurface,
              controlFocus,
              'asu:flex asu:h-8 asu:items-center asu:gap-2 asu:px-3 asu:text-left',
              className
            )}
          >
            <CalendarIcon className="asu:size-4 asu:shrink-0 asu:text-muted-foreground" />
            <span className={cn('asu:min-w-0 asu:flex-1 asu:truncate', !currentValue && 'asu:text-muted-foreground')}>
              {currentValue ? format(currentValue) : resolvedPlaceholder}
            </span>
          </PopoverTrigger>
        }
      />
      <PopoverContent aria-label={resolvedPlaceholder} className="asu:w-auto">
        <div data-slot="date-picker-content">
          {/* Opens on the month of the current value; calendarProps.defaultMonth still wins. */}
          <Calendar
            defaultMonth={currentValue}
            {...calendarProps}
            mode="single"
            selected={currentValue}
            onSelect={handleSelect}
          />
          {showTime && (
            <input
              type="time"
              step="1"
              aria-label={messages.datePicker.time}
              value={currentValue ? timeInputValue(currentValue) : ''}
              disabled={!currentValue}
              onChange={(event) => handleTimeChange(event.target.value)}
              className={cn(timeInputClassName, 'asu:mt-3')}
              data-slot="date-picker-time"
            />
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export interface DateRangePreset {
  label: string;
  getRange: () => DateRange;
}

function hoursAgo(hours: number): DateRange {
  const to = new Date();
  const from = new Date(to.getTime() - hours * 60 * 60 * 1000);
  return { from, to };
}

/** Legacy console presets; `getRange` is called at click time so each click reflects the current "now". */
function builtinPresets(messages: Messages): DateRangePreset[] {
  return [
    { label: messages.datePicker.presets.lastHour, getRange: () => hoursAgo(1) },
    { label: messages.datePicker.presets.last12Hours, getRange: () => hoursAgo(12) },
    { label: messages.datePicker.presets.lastDay, getRange: () => hoursAgo(24) },
    { label: messages.datePicker.presets.last7Days, getRange: () => hoursAgo(24 * 7) },
    { label: messages.datePicker.presets.last30Days, getRange: () => hoursAgo(24 * 30) },
  ];
}

export interface DateRangePickerProps {
  /** Controlled value. Passing the `value` key at all makes the picker controlled, so `value={undefined}` clears it. */
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (value: DateRange | undefined) => void;
  /** Called when the calendar popover opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Called when the trigger loses focus. */
  onBlur?: FocusEventHandler<HTMLButtonElement>;
  placeholder?: string;
  disabled?: boolean;
  /** Adds start/end `<input type="time" step="1">` inputs and switches the display format to include `HH:mm:ss`. */
  showTime?: boolean;
  /** Overrides the display format for each side; the default is locale-independent `YYYY-MM-DD[ HH:mm:ss]`. */
  formatDate?: (date: Date) => string;
  /** Extra props forwarded to the underlying range Calendar (e.g. `disabled` dates, `captionLayout`). */
  calendarProps?: Omit<CalendarProps, 'mode' | 'selected' | 'onSelect' | 'numberOfMonths'>;
  /** `true` renders the built-in legacy console presets; an array renders custom ones. Omit to render none. */
  presets?: boolean | DateRangePreset[];
  className?: string;
}

/** Popover trigger + two-month range Calendar, with an optional connected preset button group. */
function DateRangePicker(props: DateRangePickerProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    onOpenChange,
    onBlur,
    placeholder,
    disabled,
    showTime,
    formatDate,
    calendarProps,
    presets,
    className,
  } = props;
  const messages = useMessages();
  const [uncontrolledValue, setUncontrolledValue] = useState<DateRange | undefined>(defaultValue);
  // The preset stays pressed only while the value is still the range it produced, so any other
  // change (a manual pick, a time edit or a new value from the parent) releases it.
  const [presetSelection, setPresetSelection] = useState<{ label: string; range: DateRange } | undefined>(undefined);
  // Controlled means the `value` prop is present at all, not merely non-undefined: a parent that
  // passes value={undefined} is still controlling the field (to the empty state), not opting out.
  const isControlled = 'value' in props;
  const currentValue = isControlled ? value : uncontrolledValue;
  const format = formatDate ?? ((date: Date) => defaultFormatDate(date, showTime));

  const containerRef = useRef<HTMLDivElement>(null);
  const [triggerFieldDisabled, setTriggerFieldDisabled] = useState(false);
  // The trigger picks up `data-disabled` from an enclosing `<Field disabled>` through
  // FieldPrimitive.Control, and Base UI does not export the field context, so the presets read it
  // back off the rendered trigger after every render. That is why this effect has no dependency
  // list; a Field toggling `disabled` re-renders this component and the presets follow.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const trigger = containerRef.current?.querySelector<HTMLElement>('[data-slot="popover-trigger"]');
    setTriggerFieldDisabled(trigger?.hasAttribute('data-disabled') ?? false);
  });
  const presetsDisabled = disabled || triggerFieldDisabled;

  const presetList = useMemo(() => {
    if (presets === true) return builtinPresets(messages);
    if (Array.isArray(presets)) return presets;
    return undefined;
  }, [presets, messages]);

  const setValue = useCallback(
    (next: DateRange | undefined) => {
      if (!isControlled) setUncontrolledValue(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange]
  );

  const handleSelect = useCallback(
    (range: DateRange | undefined) => {
      if (!range) {
        setValue(undefined);
        return;
      }
      // Only showTime keeps a time-of-day around to carry forward; otherwise every pick is start
      // of day, so picking a fresh range after a showTime-less preset is never silently inverted.
      setValue({
        from: showTime && range.from && currentValue?.from ? withTimeOf(range.from, currentValue.from) : range.from,
        to: showTime && range.to && currentValue?.to ? withTimeOf(range.to, currentValue.to) : range.to,
      });
    },
    [currentValue, setValue, showTime]
  );

  const handleStartTimeChange = useCallback(
    (timeString: string) => {
      if (!currentValue?.from) return;
      setValue({ ...currentValue, from: withTimeString(currentValue.from, timeString) });
    },
    [currentValue, setValue]
  );

  const handleEndTimeChange = useCallback(
    (timeString: string) => {
      if (!currentValue?.to) return;
      setValue({ ...currentValue, to: withTimeString(currentValue.to, timeString) });
    },
    [currentValue, setValue]
  );

  const handlePresetClick = useCallback(
    (preset: DateRangePreset) => {
      const range = preset.getRange();
      setPresetSelection({ label: preset.label, range });
      setValue(range);
    },
    [setValue]
  );

  const resolvedPlaceholder = placeholder ?? messages.datePicker.rangePlaceholder;
  const displayText = currentValue?.from
    ? currentValue.to
      ? `${format(currentValue.from)} ~ ${format(currentValue.to)}`
      : format(currentValue.from)
    : undefined;

  return (
    <div
      ref={containerRef}
      className={cn('asu:flex asu:items-center asu:gap-2', className)}
      data-slot="date-range-picker"
    >
      {presetList && (
        <div
          role="group"
          aria-label={messages.datePicker.presetsLabel}
          className="asu:flex"
          data-slot="date-range-picker-presets"
        >
          {presetList.map((preset, index) => {
            const isSelected =
              presetSelection?.label === preset.label && isSameRange(presetSelection.range, currentValue);
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={isSelected}
                disabled={presetsDisabled}
                onClick={() => handlePresetClick(preset)}
                className={cn(
                  'asu:h-8 asu:min-w-[75px] asu:border asu:border-border asu:px-3 asu:text-sm asu:text-foreground asu:outline-none asu:focus-visible:ring-2 asu:focus-visible:ring-ring/40 asu:disabled:cursor-not-allowed asu:disabled:opacity-50',
                  index === 0 ? 'asu:rounded-l-sm' : 'asu:-ml-px',
                  index === presetList.length - 1 && 'asu:rounded-r-sm',
                  isSelected && 'asu:relative asu:z-10 asu:border-primary asu:text-primary'
                )}
                data-slot="date-range-picker-preset"
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      )}
      <Popover onOpenChange={(open) => onOpenChange?.(open)}>
        <FieldPrimitive.Control
          disabled={disabled}
          render={
            <PopoverTrigger
              disabled={disabled}
              onBlur={onBlur}
              className={cn(
                controlSurface,
                controlFocus,
                'asu:flex asu:h-8 asu:items-center asu:gap-2 asu:px-3 asu:text-left'
              )}
            >
              <CalendarIcon className="asu:size-4 asu:shrink-0 asu:text-muted-foreground" />
              <span className={cn('asu:min-w-0 asu:flex-1 asu:truncate', !displayText && 'asu:text-muted-foreground')}>
                {displayText ?? resolvedPlaceholder}
              </span>
            </PopoverTrigger>
          }
        />
        <PopoverContent aria-label={resolvedPlaceholder} className="asu:w-auto">
          <div data-slot="date-range-picker-content">
            {/* Opens on the month of the range start; calendarProps.defaultMonth still wins. */}
            <Calendar
              defaultMonth={currentValue?.from}
              {...calendarProps}
              mode="range"
              numberOfMonths={2}
              selected={currentValue}
              onSelect={handleSelect}
            />
            {showTime && (
              <div className="asu:mt-3 asu:flex asu:gap-2">
                <input
                  type="time"
                  step="1"
                  aria-label={messages.datePicker.startTime}
                  value={currentValue?.from ? timeInputValue(currentValue.from) : ''}
                  disabled={!currentValue?.from}
                  onChange={(event) => handleStartTimeChange(event.target.value)}
                  className={timeInputClassName}
                  data-slot="date-range-picker-start-time"
                />
                <input
                  type="time"
                  step="1"
                  aria-label={messages.datePicker.endTime}
                  value={currentValue?.to ? timeInputValue(currentValue.to) : ''}
                  disabled={!currentValue?.to}
                  onChange={(event) => handleEndTimeChange(event.target.value)}
                  className={timeInputClassName}
                  data-slot="date-range-picker-end-time"
                />
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export { DatePicker, DateRangePicker };
