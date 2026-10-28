'use client';

import { cn } from '@/lib/cn';
import { Progress as ProgressPrimitive } from '@base-ui/react/progress';
import { type VariantProps, cva } from 'class-variance-authority';

const trackVariants = cva('asu:block asu:w-full asu:overflow-hidden asu:rounded-full asu:bg-accent-selected', {
  variants: {
    size: {
      xs: 'asu:h-1',
      sm: 'asu:h-1.5',
      md: 'asu:h-2',
    },
  },
  defaultVariants: { size: 'sm' },
});

// The fill uses the text colour of each tone, the one that stays 3:1 against the track in both themes.
const indicatorVariants = cva(
  'asu:block asu:h-full asu:rounded-full asu:transition-[width] asu:motion-reduce:transition-none asu:motion-safe:data-indeterminate:w-1/3 asu:motion-safe:data-indeterminate:animate-progress-indeterminate asu:motion-reduce:data-indeterminate:w-full asu:motion-reduce:data-indeterminate:opacity-50',
  {
    variants: {
      variant: {
        default: 'asu:bg-primary-text',
        success: 'asu:bg-success-foreground',
        warning: 'asu:bg-warning-foreground',
        destructive: 'asu:bg-destructive-text',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

/**
 * A `null` value makes the bar indeterminate. A progress bar has no default name, because only the caller
 * knows what is progressing, so give it an `aria-label` or an `aria-labelledby`.
 */
export interface ProgressProps
  extends
    Omit<ProgressPrimitive.Root.Props, 'className' | 'children'>,
    VariantProps<typeof trackVariants>,
    VariantProps<typeof indicatorVariants> {
  className?: string;
}

function Progress({ className, size, variant, ...props }: ProgressProps) {
  return (
    <ProgressPrimitive.Root className={cn('asu:block asu:w-full', className)} {...props} data-slot="progress">
      <ProgressPrimitive.Track className={trackVariants({ size })}>
        <ProgressPrimitive.Indicator className={indicatorVariants({ variant })} />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}

export { Progress };
