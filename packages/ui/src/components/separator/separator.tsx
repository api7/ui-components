'use client';

import { cn } from '@/lib/cn';
import { Separator as SeparatorPrimitive } from '@base-ui/react/separator';

export type SeparatorProps = Omit<SeparatorPrimitive.Props, 'className'> & { className?: string };

function Separator({ className, orientation = 'horizontal', ...props }: SeparatorProps) {
  return (
    <SeparatorPrimitive
      orientation={orientation}
      className={cn(
        'shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch',
        className
      )}
      {...props}
      data-slot="separator"
    />
  );
}

export { Separator };
