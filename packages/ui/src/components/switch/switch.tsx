'use client';

import { cn } from '@/lib/cn';
import { Switch as SwitchPrimitive } from '@base-ui/react/switch';

export type SwitchProps = Omit<SwitchPrimitive.Root.Props, 'className'> & {
  className?: string;
  size?: 'sm' | 'md';
};

function Switch({ className, size = 'md', ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-size={size}
      // The controls that are not buttons say so to the drawer, which would take a press on them for a swipe. See the test of
      // the drawer.
      data-base-ui-swipe-ignore
      className={cn(
        'group/switch peer relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40 data-checked:bg-primary data-unchecked:bg-input data-disabled:cursor-not-allowed data-disabled:opacity-50 data-[size=md]:h-5 data-[size=md]:w-9 data-[size=sm]:h-4 data-[size=sm]:w-7',
        className
      )}
      {...props}
      data-slot="switch"
    >
      <SwitchPrimitive.Thumb
        className="pointer-events-none block rounded-full bg-background shadow-sm transition-transform group-data-[size=md]/switch:size-4 group-data-[size=sm]/switch:size-3 data-unchecked:translate-x-0 group-data-[size=md]/switch:data-checked:translate-x-4 group-data-[size=sm]/switch:data-checked:translate-x-3"
        data-slot="switch-thumb"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
