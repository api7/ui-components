'use client';

import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { type VariantProps, cva } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import type { ComponentProps } from 'react';

const spinnerVariants = cva('shrink-0 animate-spin motion-reduce:animate-none', {
  variants: {
    size: {
      xs: 'size-3',
      sm: 'size-4',
      md: 'size-6',
      lg: 'size-8',
    },
  },
  defaultVariants: { size: 'md' },
});

/**
 * The spinner is an SVG that takes its colour from the text colour, so set it with a `text-*` class. An
 * `aria-label` overrides the localized default announcement.
 */
export type SpinnerProps = Omit<ComponentProps<'svg'>, 'ref'> & VariantProps<typeof spinnerVariants>;

function Spinner({ className, size, ...props }: SpinnerProps) {
  const messages = useMessages();
  return (
    <LoaderCircle
      role="status"
      aria-label={messages.spinner.label}
      className={cn(spinnerVariants({ size }), className)}
      {...props}
      data-slot="spinner"
    />
  );
}

export { Spinner, spinnerVariants };
