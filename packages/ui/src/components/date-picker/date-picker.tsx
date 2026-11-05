'use client';

import { Calendar, type CalendarProps } from '@/components/calendar/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/popover/popover';
import { useMessages } from '@/config/config-provider';
import { useFieldLabelWithText } from '@/hooks/use-field-label-with-text';
import { cn } from '@/lib/cn';
import { controlFocus, controlSurface } from '@/lib/control';
import { Field as FieldPrimitive } from '@base-ui/react/field';
import { CalendarIcon } from 'lucide-react';
import { type FocusEventHandler, useCallback, useState } from 'react';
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

const timeInputClassName = cn(controlSurface, controlFocus, 'h-8 w-full px-3');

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
  const { ref: triggerRef, textId, labelledBy } = useFieldLabelWithText();

  return (
    <Popover onOpenChange={(open) => onOpenChange?.(open)}>
      <FieldPrimitive.Control
        disabled={disabled}
        render={
          <PopoverTrigger
            ref={triggerRef}
            aria-labelledby={labelledBy}
            disabled={disabled}
            onBlur={onBlur}
            className={cn(controlSurface, controlFocus, 'flex h-8 items-center gap-2 px-3 text-left', className)}
          >
            <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
            <span id={textId} className={cn('min-w-0 flex-1 truncate', !currentValue && 'text-muted-foreground')}>
              {currentValue ? format(currentValue) : resolvedPlaceholder}
            </span>
          </PopoverTrigger>
        }
      />
      <PopoverContent aria-label={resolvedPlaceholder} className="w-auto">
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
              className={cn(timeInputClassName, 'mt-3')}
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
  /** Ranges listed beside the calendar. Omit to render none. */
  presets?: DateRangePreset[];
  /** Applied to the trigger, like `DatePicker`. */
  className?: string;
}

/** Popover trigger + two-month range Calendar, with optional preset ranges listed beside the calendar. */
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
  const [presetSelection, setPresetSelection] = useState<
    { index: number; label: string; range: DateRange } | undefined
  >(undefined);
  // Controlled means the `value` prop is present at all, not merely non-undefined: a parent that
  // passes value={undefined} is still controlling the field (to the empty state), not opting out.
  const isControlled = 'value' in props;
  const currentValue = isControlled ? value : uncontrolledValue;
  const format = formatDate ?? ((date: Date) => defaultFormatDate(date, showTime));

  const [open, setOpen] = useState(false);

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
    (preset: DateRangePreset, index: number) => {
      const range = preset.getRange();
      setPresetSelection({ index, label: preset.label, range });
      setValue(range);
      // A preset is a complete range, so choosing one applies it and leaves nothing more to pick.
      setOpen(false);
      onOpenChange?.(false);
    },
    [onOpenChange, setValue]
  );

  const resolvedPlaceholder = placeholder ?? messages.datePicker.rangePlaceholder;
  const { ref: triggerRef, textId, labelledBy } = useFieldLabelWithText();
  const displayText = currentValue?.from
    ? currentValue.to
      ? `${format(currentValue.from)} ~ ${format(currentValue.to)}`
      : format(currentValue.from)
    : undefined;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        onOpenChange?.(next);
      }}
    >
      <FieldPrimitive.Control
        disabled={disabled}
        render={
          <PopoverTrigger
            ref={triggerRef}
            aria-labelledby={labelledBy}
            disabled={disabled}
            onBlur={onBlur}
            className={cn(controlSurface, controlFocus, 'flex h-8 items-center gap-2 px-3 text-left', className)}
          >
            <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
            <span id={textId} className={cn('min-w-0 flex-1 truncate', !displayText && 'text-muted-foreground')}>
              {displayText ?? resolvedPlaceholder}
            </span>
          </PopoverTrigger>
        }
      />
      <PopoverContent aria-label={resolvedPlaceholder} className="w-auto">
        <div className="flex gap-3" data-slot="date-range-picker-content">
          {presets && presets.length > 0 && (
            <div
              role="group"
              aria-label={messages.datePicker.presetsLabel}
              className="flex shrink-0 flex-col gap-1 border-r border-border pr-3"
              data-slot="date-range-picker-presets"
            >
              {presets.map((preset, index) => {
                const isSelected =
                  presetSelection?.index === index &&
                  presetSelection.label === preset.label &&
                  isSameRange(presetSelection.range, currentValue);
                return (
                  <button
                    key={index}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handlePresetClick(preset, index)}
                    className={cn(
                      'h-8 whitespace-nowrap rounded-sm px-3 text-left text-sm text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/40',
                      isSelected && 'bg-accent font-medium text-primary-text'
                    )}
                    data-slot="date-range-picker-preset"
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          )}
          <div>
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
              <div className="mt-3 flex gap-2">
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
        </div>
      </PopoverContent>
    </Popover>
  );
}

export { DatePicker, DateRangePicker };
