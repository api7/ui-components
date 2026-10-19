'use client';

import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import { cn } from '@/lib/cn';
import { CheckIcon, MinusIcon } from 'lucide-react';

export type CheckboxProps = Omit<CheckboxPrimitive.Root.Props, 'className'> & { className?: string };

function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      // The controls that are not buttons say so to the drawer, which would take a press on them for a swipe. See the test of
      // the drawer.
      data-base-ui-swipe-ignore
      className={cn(
        'asu:peer asu:inline-flex asu:size-4 asu:shrink-0 asu:items-center asu:justify-center asu:rounded-sm asu:border asu:border-input asu:bg-background asu:text-primary-foreground asu:transition-colors asu:outline-none asu:focus-visible:ring-2 asu:focus-visible:ring-ring/40 asu:data-checked:border-primary asu:data-checked:bg-primary asu:data-indeterminate:border-primary asu:data-indeterminate:bg-primary asu:data-disabled:cursor-not-allowed asu:data-disabled:opacity-50 asu:aria-invalid:border-destructive',
        className,
      )}
      {...props}
      data-slot="checkbox"
    >
      <CheckboxPrimitive.Indicator
        className="asu:flex asu:items-center asu:justify-center"
        data-slot="checkbox-indicator"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            {state.indeterminate ? <MinusIcon className="asu:size-3" /> : <CheckIcon className="asu:size-3" />}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
