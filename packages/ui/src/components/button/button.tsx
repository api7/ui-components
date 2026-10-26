'use client';

import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { type VariantProps, cva } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';

const buttonVariants = cva(
  "asu:inline-flex asu:shrink-0 asu:items-center asu:justify-center asu:gap-2 asu:rounded-md asu:border asu:border-transparent asu:text-sm asu:font-medium asu:whitespace-nowrap asu:transition-colors asu:outline-none asu:select-none asu:focus-visible:ring-2 asu:focus-visible:ring-ring/40 asu:disabled:pointer-events-none asu:disabled:opacity-50 asu:data-disabled:pointer-events-none asu:data-disabled:opacity-50 asu:[&_svg]:pointer-events-none asu:[&_svg]:shrink-0 asu:[&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        primary: 'asu:bg-primary asu:text-primary-foreground asu:hover:bg-primary-hover',
        secondary: 'asu:bg-secondary asu:text-secondary-foreground asu:hover:bg-secondary-hover',
        outline:
          'asu:border-input asu:bg-background asu:text-foreground asu:hover:bg-accent asu:hover:text-accent-foreground',
        ghost: 'asu:text-foreground asu:hover:bg-accent asu:hover:text-accent-foreground',
        destructive: 'asu:bg-destructive asu:text-destructive-foreground asu:hover:bg-destructive-hover',
        link: 'asu:text-primary-text asu:underline-offset-4 asu:hover:underline',
      },
      size: {
        sm: 'asu:h-6 asu:px-2 asu:text-xs',
        md: 'asu:h-8 asu:px-3',
        lg: 'asu:h-10 asu:px-4',
        icon: 'asu:size-8 asu:px-0',
      },
    },
    compoundVariants: [{ variant: 'link', className: 'asu:h-auto asu:px-0' }],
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
      {loading && <LoaderCircle aria-hidden="true" className="asu:animate-spin" />}
      {loading && <span className="asu:sr-only">{`${loadingLabel ?? messages.button.loading} `}</span>}
      {children}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
