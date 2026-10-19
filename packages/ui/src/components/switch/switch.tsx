'use client';

import { Switch as SwitchPrimitive } from '@base-ui/react/switch';
import { cn } from '@/lib/cn';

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
        'asu:group/switch asu:peer asu:relative asu:inline-flex asu:shrink-0 asu:items-center asu:rounded-full asu:p-0.5 asu:transition-colors asu:outline-none asu:focus-visible:ring-2 asu:focus-visible:ring-ring/40 asu:data-checked:bg-primary asu:data-unchecked:bg-input asu:data-disabled:cursor-not-allowed asu:data-disabled:opacity-50 asu:data-[size=md]:h-5 asu:data-[size=md]:w-9 asu:data-[size=sm]:h-4 asu:data-[size=sm]:w-7',
        className,
      )}
      {...props}
      data-slot="switch"
    >
      <SwitchPrimitive.Thumb
        className="asu:pointer-events-none asu:block asu:rounded-full asu:bg-background asu:shadow-sm asu:transition-transform asu:group-data-[size=md]/switch:size-4 asu:group-data-[size=sm]/switch:size-3 asu:data-unchecked:translate-x-0 asu:group-data-[size=md]/switch:data-checked:translate-x-4 asu:group-data-[size=sm]/switch:data-checked:translate-x-3"
        data-slot="switch-thumb"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
