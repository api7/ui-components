'use client';

import { cn } from '@/lib/cn';
import { Radio as RadioPrimitive } from '@base-ui/react/radio';
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group';

export type RadioGroupProps = Omit<RadioGroupPrimitive.Props, 'className'> & { className?: string };
export type RadioGroupItemProps = Omit<RadioPrimitive.Root.Props, 'className'> & { className?: string };

function RadioGroup({ className, ...props }: RadioGroupProps) {
  return <RadioGroupPrimitive className={cn('flex flex-col gap-2', className)} {...props} data-slot="radio-group" />;
}

function RadioGroupItem({ className, ...props }: RadioGroupItemProps) {
  return (
    <RadioPrimitive.Root
      // The controls that are not buttons say so to the drawer, which would take a press on them for a swipe. See the test of
      // the drawer.
      data-base-ui-swipe-ignore
      className={cn(
        'peer relative inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-input bg-background transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40 data-checked:border-primary data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive',
        className
      )}
      {...props}
      data-slot="radio-group-item"
    >
      <RadioPrimitive.Indicator
        className="size-1.5 rounded-full bg-primary-foreground"
        data-slot="radio-group-indicator"
      />
    </RadioPrimitive.Root>
  );
}

export { RadioGroup, RadioGroupItem };
