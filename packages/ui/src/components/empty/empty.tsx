import { cn } from '@/lib/cn';
import { type VariantProps, cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';

// The container follows the legacy console's empty card: a 3px dashed border,
// content centered, 16px of vertical padding. In the light theme the border token is
// the same #F0F0F0 the legacy card uses.
const emptyVariants = cva(
  'flex w-full min-w-0 flex-col items-center justify-center gap-3 rounded-sm border-[3px] border-dashed border-border px-4 py-4 text-center'
);

// The default media is the legacy 76px illustration slot. The icon variant has
// no legacy counterpart: it is the shadcn convention of an icon inside a small
// muted rounded square.
const emptyMediaVariants = cva('flex shrink-0 items-center justify-center', {
  variants: {
    variant: {
      default: 'size-[76px] [&_img]:size-full [&_img]:object-contain [&_svg]:size-full',
      icon: 'size-10 rounded-sm bg-muted text-foreground [&_svg:not([class*=size-])]:size-5',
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
    <div className={cn('flex max-w-sm flex-col items-center gap-1', className)} {...props} data-slot="empty-header" />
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
  return <div className={cn('text-base font-medium text-foreground', className)} {...props} data-slot="empty-title" />;
}

function EmptyDescription({ className, ...props }: EmptyDescriptionProps) {
  return <div className={cn('text-xs text-muted-foreground', className)} {...props} data-slot="empty-description" />;
}

function EmptyContent({ className, ...props }: EmptyContentProps) {
  return (
    <div className={cn('flex max-w-sm flex-col items-center gap-2', className)} {...props} data-slot="empty-content" />
  );
}

export { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle, emptyMediaVariants };
