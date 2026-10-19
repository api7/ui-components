import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

export type SkeletonProps = ComponentProps<'div'>;

function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div className={cn('asu:animate-pulse asu:rounded-sm asu:bg-muted', className)} {...props} data-slot="skeleton" />
  );
}

export { Skeleton };
