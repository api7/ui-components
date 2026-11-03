'use client';

import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { type VariantProps, cva } from 'class-variance-authority';
import { XIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

// Each color reads its background and text from the private theme variables `--badge-<color>-bg`
// and `--badge-<color>-fg`, which hold the palette steps in BADGE_STEPS in src/tokens/contrast.ts
// for the current theme. badgePairs there checks each pair for WCAG AA, and badge.test.tsx compares
// the rendered colors with the steps in both themes. The colors mirror the palette families in
// src/tokens/types.ts, display.test.tsx iterates FAMILIES so the two cannot drift apart.
const badgeVariants = cva(
  'inline-flex min-h-5 max-w-[500px] items-center gap-1.5 rounded-full px-2 text-xs font-medium',
  {
    variants: {
      color: {
        gray: 'bg-(--badge-gray-bg) text-(color:--badge-gray-fg)',
        slate: 'bg-(--badge-slate-bg) text-(color:--badge-slate-fg)',
        blue: 'bg-(--badge-blue-bg) text-(color:--badge-blue-fg)',
        green: 'bg-(--badge-green-bg) text-(color:--badge-green-fg)',
        red: 'bg-(--badge-red-bg) text-(color:--badge-red-fg)',
        yellow: 'bg-(--badge-yellow-bg) text-(color:--badge-yellow-fg)',
        orange: 'bg-(--badge-orange-bg) text-(color:--badge-orange-fg)',
        cyan: 'bg-(--badge-cyan-bg) text-(color:--badge-cyan-fg)',
        indigo: 'bg-(--badge-indigo-bg) text-(color:--badge-indigo-fg)',
        purple: 'bg-(--badge-purple-bg) text-(color:--badge-purple-fg)',
        pink: 'bg-(--badge-pink-bg) text-(color:--badge-pink-fg)',
      },
    },
    defaultVariants: { color: 'gray' },
  }
);

export type BadgeColor = NonNullable<VariantProps<typeof badgeVariants>['color']>;

export type BadgeProps = Omit<ComponentProps<'span'>, 'color'> & {
  color?: BadgeColor;
  dot?: boolean;
  /** Shows a remove button. The caller owns the selected value and removes the badge. */
  onRemove?: ComponentProps<'button'>['onClick'];
  /** Accessible name of the remove button, defaults to the localized action and plain text children. */
  removeLabel?: string;
  /** Disables the remove button without hiding it. */
  disabled?: boolean;
};

function Badge({
  color = 'gray',
  dot = false,
  onRemove,
  removeLabel,
  disabled = false,
  className,
  children,
  ...props
}: BadgeProps) {
  const messages = useMessages();
  const label = typeof children === 'string' || typeof children === 'number' ? String(children) : undefined;
  const defaultRemoveLabel = label ? `${messages.badge.remove} ${label}` : messages.badge.remove;

  return (
    <span data-color={color} className={cn(badgeVariants({ color }), className)} {...props} data-slot="badge">
      {dot && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" data-slot="badge-dot" />}
      {/* Tailwind's reset makes a picture a block, which would put the text of the label under it. The picture goes back
          to the line of the text, with the gap of the badge after it when it leads the label. */}
      <span className="truncate [&_img]:inline-block [&_svg]:inline-block [&_img]:align-text-bottom [&_svg]:align-text-bottom [&>img:first-child]:me-1.5 [&>svg:first-child]:me-1.5">
        {children}
      </span>
      {onRemove && (
        <button
          type="button"
          disabled={disabled}
          aria-label={removeLabel?.trim() ? removeLabel : defaultRemoveLabel}
          className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none enabled:hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-current disabled:cursor-not-allowed disabled:opacity-50"
          onPointerDown={(event) => event.stopPropagation()}
          onMouseDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
          }}
          onKeyUp={(event) => {
            if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
          }}
          onClick={(event) => {
            event.stopPropagation();
            onRemove(event);
          }}
          data-slot="badge-remove"
        >
          <XIcon aria-hidden="true" className="pointer-events-none size-3" />
        </button>
      )}
    </span>
  );
}

export { Badge, badgeVariants };
