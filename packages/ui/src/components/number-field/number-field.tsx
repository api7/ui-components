'use client';

import { useLocale, useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { controlFocusWithin, controlSurface } from '@/lib/control';
import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { useId } from 'react';

// `basis-1/2 grow-0 shrink-0` sizes each button to exactly half the column height by
// percentage, so the `border-b` divider on the increment button draws inside that fixed
// box instead of shifting the flex distribution between the two buttons by its width.
const stepperButtonClassName =
  'asu:flex asu:basis-1/2 asu:grow-0 asu:shrink-0 asu:items-center asu:justify-center asu:text-muted-foreground asu:hover:bg-accent asu:hover:text-accent-foreground asu:disabled:cursor-not-allowed asu:disabled:opacity-50 asu:[&_svg]:size-3';

export type NumberFieldProps = Omit<NumberFieldPrimitive.Root.Props, 'className' | 'children'> & {
  className?: string;
  placeholder?: string;
  /** Shows the vertical increment/decrement column. Hidden by default, like the legacy console. */
  showStepper?: boolean;
  /** Unit rendered as an addon after the field, e.g. "s" or "ms". */
  unit?: ReactNode;
  incrementLabel?: string;
  decrementLabel?: string;
};

function NumberField({
  className,
  placeholder,
  showStepper = false,
  unit,
  incrementLabel,
  decrementLabel,
  locale,
  format,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  ...props
}: NumberFieldProps) {
  const messages = useMessages();
  const uiLocale = useLocale();
  const unitId = useId();
  const hasUnit = unit !== undefined && unit !== null && unit !== false && unit !== '';
  const describedBy = [ariaDescribedby, hasUnit ? unitId : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <NumberFieldPrimitive.Root
      locale={locale ?? uiLocale}
      // Ports, timeouts and counts read better without group separators; pass
      // `format={{ useGrouping: true }}` (or any other Intl options) to change it.
      format={{ useGrouping: false, ...format }}
      className={cn('asu:group/number-field asu:flex asu:w-full', className)}
      {...props}
      data-slot="number-field"
    >
      <NumberFieldPrimitive.Group
        className={cn(
          controlSurface,
          controlFocusWithin,
          'asu:flex asu:h-8 asu:flex-1 asu:overflow-hidden',
          hasUnit ? 'asu:rounded-l-sm asu:rounded-r-none' : 'asu:rounded-sm'
        )}
        data-slot="number-field-group"
      >
        <NumberFieldPrimitive.Input
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={describedBy}
          className="asu:min-w-0 asu:flex-1 asu:bg-transparent asu:px-3 asu:text-left asu:text-foreground asu:tabular-nums asu:outline-none asu:placeholder:text-muted-foreground"
          data-slot="number-field-input"
        />
        {showStepper && (
          <div
            className="asu:flex asu:w-6 asu:shrink-0 asu:flex-col asu:border-l asu:border-input"
            data-slot="number-field-stepper"
          >
            <NumberFieldPrimitive.Increment
              aria-label={incrementLabel ?? messages.numberField.increment}
              className={cn(stepperButtonClassName, 'asu:border-b asu:border-input')}
              data-slot="number-field-increment"
            >
              <ChevronUp />
            </NumberFieldPrimitive.Increment>
            <NumberFieldPrimitive.Decrement
              aria-label={decrementLabel ?? messages.numberField.decrement}
              className={stepperButtonClassName}
              data-slot="number-field-decrement"
            >
              <ChevronDown />
            </NumberFieldPrimitive.Decrement>
          </div>
        )}
      </NumberFieldPrimitive.Group>
      {hasUnit && (
        <span
          id={unitId}
          className="asu:flex asu:shrink-0 asu:items-center asu:rounded-r-sm asu:border asu:border-l-0 asu:border-input asu:bg-muted asu:px-3 asu:text-sm asu:text-muted-foreground asu:group-data-disabled/number-field:opacity-50"
          data-slot="number-field-unit"
        >
          {unit}
        </span>
      )}
    </NumberFieldPrimitive.Root>
  );
}

export { NumberField };
