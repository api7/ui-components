'use client';

import { cn } from '@/lib/cn';
import { Radio as RadioPrimitive } from '@base-ui/react/radio';
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group';

export type RadioGroupProps = Omit<RadioGroupPrimitive.Props, 'className'> & { className?: string };
export type RadioGroupItemProps = Omit<RadioPrimitive.Root.Props, 'className'> & { className?: string };

function RadioGroup({ className, ...props }: RadioGroupProps) {
  return (
    <RadioGroupPrimitive
      className={cn('asu:flex asu:flex-col asu:gap-2', className)}
      {...props}
      data-slot="radio-group"
    />
  );
}

function RadioGroupItem({ className, ...props }: RadioGroupItemProps) {
  return (
    <RadioPrimitive.Root
      // The controls that are not buttons say so to the drawer, which would take a press on them for a swipe. See the test of
      // the drawer.
      data-base-ui-swipe-ignore
      className={cn(
        'asu:peer asu:relative asu:inline-flex asu:size-4 asu:shrink-0 asu:items-center asu:justify-center asu:rounded-full asu:border asu:border-input asu:bg-background asu:transition-colors asu:outline-none asu:focus-visible:ring-2 asu:focus-visible:ring-ring/40 asu:data-checked:border-primary asu:data-checked:bg-primary asu:data-disabled:cursor-not-allowed asu:data-disabled:opacity-50 asu:aria-invalid:border-destructive',
        className
      )}
      {...props}
      data-slot="radio-group-item"
    >
      <RadioPrimitive.Indicator
        className="asu:size-1.5 asu:rounded-full asu:bg-primary-foreground"
        data-slot="radio-group-indicator"
      />
    </RadioPrimitive.Root>
  );
}

export { RadioGroup, RadioGroupItem };
