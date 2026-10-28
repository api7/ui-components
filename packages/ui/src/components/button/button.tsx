'use client';

import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { type VariantProps, cva } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent text-sm font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover',
        outline: 'border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground',
        ghost: 'text-foreground hover:bg-accent hover:text-accent-foreground',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive-hover',
        link: 'text-primary-text underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-6 px-2 text-xs',
        md: 'h-8 px-3',
        lg: 'h-10 px-4',
        icon: 'size-8 px-0',
      },
    },
    compoundVariants: [{ variant: 'link', className: 'h-auto px-0' }],
    defaultVariants: { variant: 'primary', size: 'md' },
  }
);

/**
 * Base UI's Button enforces button semantics (`role="button"`, keyboard
 * interaction, disabled state) on whatever `render` points at, so links must
 * not be rendered through it. Style the anchor or router link element
 * directly with `buttonVariants()` instead, and give it `data-slot="button"` so the
 * library's scoped CSS reset applies to it.
 */
export interface ButtonProps extends Omit<ButtonPrimitive.Props, 'className'>, VariantProps<typeof buttonVariants> {
  className?: string;
  loading?: boolean;
  loadingLabel?: string;
}

function Button({
  className,
  variant,
  size,
  loading = false,
  loadingLabel,
  disabled,
  focusableWhenDisabled,
  children,
  ...props
}: ButtonProps) {
  const messages = useMessages();
  return (
    <ButtonPrimitive
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      focusableWhenDisabled={focusableWhenDisabled ?? loading}
      aria-busy={loading || undefined}
      {...props}
      data-slot="button"
      data-variant={variant === null ? undefined : (variant ?? 'primary')}
    >
      {loading && <LoaderCircle aria-hidden="true" className="animate-spin" />}
      {loading && <span className="sr-only">{`${loadingLabel ?? messages.button.loading} `}</span>}
      {children}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
