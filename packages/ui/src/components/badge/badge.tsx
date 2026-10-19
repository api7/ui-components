import { type VariantProps, cva } from 'class-variance-authority';
import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

// Full class strings so Tailwind can see every color; each pair is checked for
// WCAG AA by src/tokens/contrast.ts (badgePairs). Mirrors the palette families in
// src/tokens/types.ts; display.test.tsx iterates FAMILIES so the two cannot drift apart.
const badgeVariants = cva(
  'asu:inline-flex asu:min-h-5 asu:max-w-[500px] asu:items-center asu:gap-1.5 asu:rounded-full asu:px-2 asu:text-xs asu:font-medium',
  {
    variants: {
      color: {
        gray: 'asu:bg-gray-100 asu:text-gray-700',
        slate: 'asu:bg-slate-100 asu:text-slate-700',
        blue: 'asu:bg-blue-100 asu:text-blue-700',
        green: 'asu:bg-green-100 asu:text-green-700',
        red: 'asu:bg-red-100 asu:text-red-700',
        yellow: 'asu:bg-yellow-100 asu:text-yellow-700',
        orange: 'asu:bg-orange-100 asu:text-orange-700',
        cyan: 'asu:bg-cyan-100 asu:text-cyan-700',
        indigo: 'asu:bg-indigo-100 asu:text-indigo-700',
        purple: 'asu:bg-purple-100 asu:text-purple-700',
        pink: 'asu:bg-pink-100 asu:text-pink-700',
      },
    },
    defaultVariants: { color: 'gray' },
  },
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
