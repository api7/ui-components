import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

export type SkeletonProps = ComponentProps<'div'>;

function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        'asu:animate-pulse asu:rounded-md asu:bg-accent-selected asu:motion-reduce:animate-none',
        className
      )}
      {...props}
      data-slot="skeleton"
    />
  );
}

export { Skeleton };
