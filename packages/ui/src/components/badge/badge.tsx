import { cn } from '@/lib/cn';
import { type VariantProps, cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';

// Full class strings so Tailwind can see every color. The steps are the ones in BADGE_STEPS in
// src/tokens/contrast.ts, which checks each pair for WCAG AA (badgePairs), and badge.test.tsx
// compares the rendered colors with them in both themes. Mirrors the palette families in
// src/tokens/types.ts; display.test.tsx iterates FAMILIES so the two cannot drift apart.
const badgeVariants = cva(
  'asu:inline-flex asu:min-h-5 asu:max-w-[500px] asu:items-center asu:gap-1.5 asu:rounded-full asu:px-2 asu:text-xs asu:font-medium',
  {
    variants: {
      color: {
        gray: 'asu:bg-gray-100 asu:text-gray-700 asu:dark:bg-gray-700 asu:dark:text-gray-100',
        slate: 'asu:bg-slate-100 asu:text-slate-700 asu:dark:bg-slate-700 asu:dark:text-slate-100',
        blue: 'asu:bg-blue-100 asu:text-blue-700 asu:dark:bg-blue-700 asu:dark:text-blue-100',
        green: 'asu:bg-green-100 asu:text-green-700 asu:dark:bg-green-700 asu:dark:text-green-100',
        red: 'asu:bg-red-100 asu:text-red-700 asu:dark:bg-red-700 asu:dark:text-red-100',
        yellow: 'asu:bg-yellow-100 asu:text-yellow-700 asu:dark:bg-yellow-700 asu:dark:text-yellow-100',
        orange: 'asu:bg-orange-100 asu:text-orange-700 asu:dark:bg-orange-700 asu:dark:text-orange-100',
        cyan: 'asu:bg-cyan-100 asu:text-cyan-700 asu:dark:bg-cyan-700 asu:dark:text-cyan-100',
        indigo: 'asu:bg-indigo-100 asu:text-indigo-700 asu:dark:bg-indigo-700 asu:dark:text-indigo-100',
        purple: 'asu:bg-purple-100 asu:text-purple-700 asu:dark:bg-purple-700 asu:dark:text-purple-100',
        pink: 'asu:bg-pink-100 asu:text-pink-700 asu:dark:bg-pink-700 asu:dark:text-pink-100',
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
