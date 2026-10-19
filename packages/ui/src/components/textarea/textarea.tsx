'use client';

import { cn } from '@/lib/cn';
import { controlFocus, controlSurface } from '@/lib/control';
import { Input as InputPrimitive } from '@base-ui/react/input';
import type { ChangeEvent, ComponentProps } from 'react';

/**
 * Base UI's Field.Control (which Input wraps) derives `id`, `name`, `disabled`,
 * `autoFocus`, the controlled/uncontrolled `value`/`defaultValue` and the field's
 * dirty/filled/validity tracking from the props it receives directly, not from
 * props on whatever element `render` points at: a render element's own props win
 * the merge, so leaving these on the spread that reaches `<textarea>` would break
 * the FieldLabel association, leave the field thinking the control is enabled, and
 * bypass Field.Control's autofocus tracking. They are therefore forwarded to
 * InputPrimitive itself; only the remaining native textarea attributes go through
 * `render={<textarea .../>}`, with `data-slot="textarea"` written after that spread
 * so a composing parent's own `data-slot` prop cannot beat it. `onChange` still
 * fires with a real textarea change event, so a native-event handler works too, it
 * is just typed for `<input>` at the InputPrimitive boundary since Input has no
 * textarea variant.
 */
export type TextareaProps = Omit<ComponentProps<'textarea'>, 'className' | 'value' | 'defaultValue'> & {
  className?: string;
  value?: InputPrimitive.Props['value'];
  defaultValue?: InputPrimitive.Props['defaultValue'];
  onValueChange?: InputPrimitive.Props['onValueChange'];
};

function Textarea({
  className,
  id,
  name,
  disabled,
  autoFocus,
  value,
  defaultValue,
  onChange,
  onValueChange,
  ...rest
}: TextareaProps) {
  return (
    <InputPrimitive
      id={id}
      name={name}
      disabled={disabled}
      autoFocus={autoFocus}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      onChange={onChange as ((event: ChangeEvent<HTMLInputElement>) => void) | undefined}
      render={<textarea {...rest} data-slot="textarea" />}
      className={cn(controlSurface, controlFocus, 'asu:min-h-16 asu:px-3 asu:py-2 asu:field-sizing-content', className)}
    />
  );
}

export { Textarea };
