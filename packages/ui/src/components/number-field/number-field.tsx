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
  'flex basis-1/2 grow-0 shrink-0 items-center justify-center text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-3';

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
      className={cn('group/number-field flex w-full', className)}
      {...props}
      data-slot="number-field"
    >
      <NumberFieldPrimitive.Group
        className={cn(
          controlSurface,
          controlFocusWithin,
          'flex h-8 flex-1 overflow-hidden',
          hasUnit ? 'rounded-l-sm rounded-r-none' : 'rounded-sm'
        )}
        data-slot="number-field-group"
      >
        <NumberFieldPrimitive.Input
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={describedBy}
          className="min-w-0 flex-1 bg-transparent px-3 text-left text-foreground tabular-nums outline-none placeholder:text-muted-foreground"
          data-slot="number-field-input"
        />
        {showStepper && (
          <div className="flex w-6 shrink-0 flex-col border-l border-input" data-slot="number-field-stepper">
            <NumberFieldPrimitive.Increment
              aria-label={incrementLabel ?? messages.numberField.increment}
              className={cn(stepperButtonClassName, 'border-b border-input')}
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
          className="flex shrink-0 items-center rounded-r-sm border border-l-0 border-input bg-muted px-3 text-sm text-muted-foreground group-data-disabled/number-field:opacity-50"
          data-slot="number-field-unit"
        >
          {unit}
        </span>
      )}
    </NumberFieldPrimitive.Root>
  );
}

export { NumberField };
