import { cn } from '@/lib/cn';
import { type VariantProps, cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';

// The container follows the legacy console's empty card: a 3px dashed border,
// content centered, 16px of vertical padding. In the light theme the border token is
// the same #F0F0F0 the legacy card uses.
const emptyVariants = cva(
  'asu:flex asu:w-full asu:min-w-0 asu:flex-col asu:items-center asu:justify-center asu:gap-3 asu:rounded-sm asu:border-[3px] asu:border-dashed asu:border-border asu:px-4 asu:py-4 asu:text-center'
);

// The default media is the legacy 76px illustration slot. The icon variant has
// no legacy counterpart: it is the shadcn convention of an icon inside a small
// muted rounded square.
const emptyMediaVariants = cva('asu:flex asu:shrink-0 asu:items-center asu:justify-center', {
  variants: {
    variant: {
      default: 'asu:size-[76px] asu:[&_img]:size-full asu:[&_img]:object-contain asu:[&_svg]:size-full',
      icon: 'asu:size-10 asu:rounded-sm asu:bg-muted asu:text-foreground asu:[&_svg:not([class*=size-])]:size-5',
    },
  },
  defaultVariants: { variant: 'default' },
});

export type EmptyProps = ComponentProps<'div'>;
export type EmptyHeaderProps = ComponentProps<'div'>;
export type EmptyMediaProps = ComponentProps<'div'> & VariantProps<typeof emptyMediaVariants>;
export type EmptyTitleProps = ComponentProps<'div'>;
export type EmptyDescriptionProps = ComponentProps<'div'>;
export type EmptyContentProps = ComponentProps<'div'>;

function Empty({ className, ...props }: EmptyProps) {
  return <div className={cn(emptyVariants(), className)} {...props} data-slot="empty" />;
}

function EmptyHeader({ className, ...props }: EmptyHeaderProps) {
  return (
    <div
      className={cn('asu:flex asu:max-w-sm asu:flex-col asu:items-center asu:gap-1', className)}
      {...props}
      data-slot="empty-header"
    />
  );
}

function EmptyMedia({ variant = 'default', className, ...props }: EmptyMediaProps) {
  return (
    <div
      className={cn(emptyMediaVariants({ variant }), className)}
      data-variant={variant}
      {...props}
      data-slot="empty-media"
    />
  );
}

function EmptyTitle({ className, ...props }: EmptyTitleProps) {
  return (
    <div
      className={cn('asu:text-base asu:font-medium asu:text-foreground', className)}
      {...props}
      data-slot="empty-title"
    />
  );
}

function EmptyDescription({ className, ...props }: EmptyDescriptionProps) {
  return (
    <div className={cn('asu:text-xs asu:text-muted-foreground', className)} {...props} data-slot="empty-description" />
  );
}

function EmptyContent({ className, ...props }: EmptyContentProps) {
  return (
    <div
      className={cn('asu:flex asu:max-w-sm asu:flex-col asu:items-center asu:gap-2', className)}
      {...props}
      data-slot="empty-content"
    />
  );
}

export { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle, emptyMediaVariants };
