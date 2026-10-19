'use client';

import { lazy, Suspense, useRef } from 'react';
import type { DateRange } from 'react-day-picker';
import type { DatePickerProps, DateRangePickerProps } from '@/components/date-picker/date-picker';
import { useFieldContext } from '@/components/form/form-context';
import { FormItem, type FormItemProps } from '@/components/form/form-item';
import { Skeleton } from '@/components/skeleton/skeleton';

// The pickers pull in react-day-picker and date-fns, which most forms never render. Loading them
// on demand keeps them out of the module graph a page needs to hydrate a form without date fields.
const DatePicker = lazy(() => import('@/components/date-picker/date-picker').then((m) => ({ default: m.DatePicker })));
const DateRangePicker = lazy(() =>
  import('@/components/date-picker/date-picker').then((m) => ({ default: m.DateRangePicker })),
);

function PickerFallback() {
  return <Skeleton className="asu:h-8 asu:w-full" />;
}

type BoundPickerProps = 'value' | 'defaultValue' | 'onValueChange' | 'onOpenChange' | 'onBlur' | 'className';

export type DatePickerFieldProps = Omit<FormItemProps, 'layout'> & Omit<DatePickerProps, BoundPickerProps>;

export type DateRangePickerFieldProps = Omit<FormItemProps, 'layout'> & Omit<DateRangePickerProps, BoundPickerProps>;

/**
 * Tracks whether the calendar popover is open. Opening it moves focus off the trigger; that blur
 * is not the user leaving the field, so it is ignored and closing the popover marks the field
 * blurred instead.
 */
function usePopoverBlur(handleBlur: () => void) {
  const openRef = useRef(false);
  return {
    onOpenChange: (open: boolean) => {
      openRef.current = open;
      if (!open) handleBlur();
    },
    onBlur: () => {
      if (!openRef.current) handleBlur();
    },
  };
}

/** A DatePicker bound to the enclosing form field; the field value is a `Date` or `undefined`. */
export function DatePickerField({
  label,
  description,
  labelTooltip,
  optional,
  optionalLabel,
  moreInfoLabel,
  className,
  ...pickerProps
}: DatePickerFieldProps) {
  const field = useFieldContext<Date | undefined>();
  const blurHandlers = usePopoverBlur(field.handleBlur);
  return (
    <FormItem {...{ label, description, labelTooltip, optional, optionalLabel, moreInfoLabel, className }}>
      <Suspense fallback={<PickerFallback />}>
        <DatePicker
          {...pickerProps}
          value={field.state.value ?? undefined}
          onValueChange={(value) => field.handleChange(value)}
          {...blurHandlers}
        />
      </Suspense>
    </FormItem>
  );
}

/** A DateRangePicker bound to the enclosing form field; the field value is a `DateRange` or `undefined`. */
export function DateRangePickerField({
  label,
  description,
  labelTooltip,
  optional,
  optionalLabel,
  moreInfoLabel,
  className,
  ...pickerProps
}: DateRangePickerFieldProps) {
  const field = useFieldContext<DateRange | undefined>();
  const blurHandlers = usePopoverBlur(field.handleBlur);
  return (
    <FormItem {...{ label, description, labelTooltip, optional, optionalLabel, moreInfoLabel, className }}>
      <Suspense fallback={<PickerFallback />}>
        <DateRangePicker
          {...pickerProps}
          value={field.state.value ?? undefined}
          onValueChange={(value) => field.handleChange(value)}
          {...blurHandlers}
        />
      </Suspense>
    </FormItem>
  );
}
