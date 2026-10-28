'use client';

import { cn } from '@/lib/cn';
import { Progress as ProgressPrimitive } from '@base-ui/react/progress';
import { type VariantProps, cva } from 'class-variance-authority';

const trackVariants = cva('block w-full overflow-hidden rounded-full bg-accent-selected', {
  variants: {
    size: {
      xs: 'h-1',
      sm: 'h-1.5',
      md: 'h-2',
    },
  },
  defaultVariants: { size: 'sm' },
});

// The fill uses the text colour of each tone, the one that stays 3:1 against the track in both themes.
const indicatorVariants = cva(
  'block h-full rounded-full transition-[width] motion-reduce:transition-none motion-safe:data-indeterminate:w-1/3 motion-safe:data-indeterminate:animate-progress-indeterminate motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary-text',
        success: 'bg-success-foreground',
        warning: 'bg-warning-foreground',
        destructive: 'bg-destructive-text',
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
    <ProgressPrimitive.Root className={cn('block w-full', className)} {...props} data-slot="progress">
      <ProgressPrimitive.Track className={trackVariants({ size })}>
        <ProgressPrimitive.Indicator className={indicatorVariants({ variant })} />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}

export { Progress };
