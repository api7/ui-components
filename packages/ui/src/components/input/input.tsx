'use client';

import { Input as InputPrimitive } from '@base-ui/react/input';
import { cn } from '@/lib/cn';
import { controlFocus, controlSurface } from '@/lib/control';

export type InputProps = Omit<InputPrimitive.Props, 'className'> & { className?: string };

function Input({ className, ...props }: InputProps) {
  return (
    <InputPrimitive
      className={cn(controlSurface, controlFocus, 'asu:h-8 asu:px-3 asu:py-1', className)}
      {...props}
      data-slot="input"
    />
  );
}

export { Input };
