'use client';

import { cn } from '@/lib/cn';
import { controlFocus, controlSurface } from '@/lib/control';
import { Input as InputPrimitive } from '@base-ui/react/input';

export type InputProps = Omit<InputPrimitive.Props, 'className'> & { className?: string };

function Input({ className, ...props }: InputProps) {
  return (
    <InputPrimitive
      className={cn(controlSurface, controlFocus, 'h-8 px-3 py-1', className)}
      {...props}
      data-slot="input"
    />
  );
}

export { Input };
