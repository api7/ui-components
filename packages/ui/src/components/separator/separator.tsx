'use client';

import { Separator as SeparatorPrimitive } from '@base-ui/react/separator';
import { cn } from '@/lib/cn';

export type SeparatorProps = Omit<SeparatorPrimitive.Props, 'className'> & { className?: string };

function Separator({ className, orientation = 'horizontal', ...props }: SeparatorProps) {
  return (
    <SeparatorPrimitive
      orientation={orientation}
      className={cn(
        'asu:shrink-0 asu:bg-border asu:data-[orientation=horizontal]:h-px asu:data-[orientation=horizontal]:w-full asu:data-[orientation=vertical]:w-px asu:data-[orientation=vertical]:self-stretch',
        className,
      )}
      {...props}
      data-slot="separator"
    />
  );
}

export { Separator };
