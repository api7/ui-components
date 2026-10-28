import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

export type SkeletonProps = ComponentProps<'div'>;

function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-accent-selected motion-reduce:animate-none', className)}
      {...props}
      data-slot="skeleton"
    />
  );
}

export { Skeleton };
