'use client';

import { cn } from '@/lib/cn';
import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import { CheckIcon, MinusIcon } from 'lucide-react';

export type CheckboxProps = Omit<CheckboxPrimitive.Root.Props, 'className'> & { className?: string };

function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      // The controls that are not buttons say so to the drawer, which would take a press on them for a swipe. See the test of
      // the drawer.
      data-base-ui-swipe-ignore
      className={cn(
        'peer inline-flex size-4 shrink-0 items-center justify-center rounded-sm border border-input bg-background text-primary-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40 data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive',
        className
      )}
      {...props}
      data-slot="checkbox"
    >
      <CheckboxPrimitive.Indicator
        className="flex items-center justify-center"
        data-slot="checkbox-indicator"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            {state.indeterminate ? <MinusIcon className="size-3" /> : <CheckIcon className="size-3" />}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
