import { cn } from '@/lib/cn';
import { type VariantProps, cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';

// Each color reads its background and text from the private theme variables `--badge-<color>-bg`
// and `--badge-<color>-fg`, which hold the palette steps in BADGE_STEPS in src/tokens/contrast.ts
// for the current theme. badgePairs there checks each pair for WCAG AA, and badge.test.tsx compares
// the rendered colors with the steps in both themes. The colors mirror the palette families in
// src/tokens/types.ts, display.test.tsx iterates FAMILIES so the two cannot drift apart.
const badgeVariants = cva(
  'asu:inline-flex asu:min-h-5 asu:max-w-[500px] asu:items-center asu:gap-1.5 asu:rounded-full asu:px-2 asu:text-xs asu:font-medium',
  {
    variants: {
      color: {
        gray: 'asu:bg-(--badge-gray-bg) asu:text-(color:--badge-gray-fg)',
        slate: 'asu:bg-(--badge-slate-bg) asu:text-(color:--badge-slate-fg)',
        blue: 'asu:bg-(--badge-blue-bg) asu:text-(color:--badge-blue-fg)',
        green: 'asu:bg-(--badge-green-bg) asu:text-(color:--badge-green-fg)',
        red: 'asu:bg-(--badge-red-bg) asu:text-(color:--badge-red-fg)',
        yellow: 'asu:bg-(--badge-yellow-bg) asu:text-(color:--badge-yellow-fg)',
        orange: 'asu:bg-(--badge-orange-bg) asu:text-(color:--badge-orange-fg)',
        cyan: 'asu:bg-(--badge-cyan-bg) asu:text-(color:--badge-cyan-fg)',
        indigo: 'asu:bg-(--badge-indigo-bg) asu:text-(color:--badge-indigo-fg)',
        purple: 'asu:bg-(--badge-purple-bg) asu:text-(color:--badge-purple-fg)',
        pink: 'asu:bg-(--badge-pink-bg) asu:text-(color:--badge-pink-fg)',
      },
    },
    defaultVariants: { color: 'gray' },
  }
);

export type BadgeColor = NonNullable<VariantProps<typeof badgeVariants>['color']>;

export type BadgeProps = Omit<ComponentProps<'span'>, 'color'> & {
  color?: BadgeColor;
  dot?: boolean;
};

function Badge({ color = 'gray', dot = false, className, children, ...props }: BadgeProps) {
  return (
    <span data-color={color} className={cn(badgeVariants({ color }), className)} {...props} data-slot="badge">
      {dot && (
        <span
          aria-hidden="true"
          className="asu:size-1.5 asu:shrink-0 asu:rounded-full asu:bg-current"
          data-slot="badge-dot"
        />
      )}
      {/* The reset makes a picture inside a slot a block, which would put the text of the label under it. The picture goes back
          to the line of the text, with the gap of the badge after it when it leads the label. */}
      <span className="asu:truncate asu:[&_img]:inline-block asu:[&_svg]:inline-block asu:[&_img]:align-text-bottom asu:[&_svg]:align-text-bottom asu:[&>img:first-child]:me-1.5 asu:[&>svg:first-child]:me-1.5">
        {children}
      </span>
    </span>
  );
}

export { Badge, badgeVariants };
