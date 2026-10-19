'use client';

import { Input, type InputProps } from '@/components/input/input';
import { Textarea, type TextareaProps } from '@/components/textarea/textarea';
import { FormItem, type FormItemProps } from '@/components/form/form-item';
import { useFieldContext } from '@/components/form/form-context';

export type TextFieldProps = Omit<FormItemProps, 'layout'> &
  Omit<InputProps, 'name' | 'value' | 'defaultValue' | 'onValueChange' | 'onBlur' | 'className'>;

export function TextField({
  label,
  description,
  labelTooltip,
  optional,
  optionalLabel,
  moreInfoLabel,
  className,
  ...inputProps
}: TextFieldProps) {
  const field = useFieldContext<string>();
  return (
    <FormItem {...{ label, description, labelTooltip, optional, optionalLabel, moreInfoLabel, className }}>
      <Input
        {...inputProps}
        name={field.name}
        value={field.state.value ?? ''}
        onValueChange={(value) => field.handleChange(value)}
        onBlur={field.handleBlur}
      />
    </FormItem>
  );
}

export type TextareaFieldProps = Omit<FormItemProps, 'layout'> &
  Omit<TextareaProps, 'name' | 'value' | 'defaultValue' | 'onValueChange' | 'onBlur' | 'className'>;

export function TextareaField({
  label,
  description,
  labelTooltip,
  optional,
  optionalLabel,
  moreInfoLabel,
  className,
  ...textareaProps
}: TextareaFieldProps) {
  const field = useFieldContext<string>();
  return (
    <FormItem {...{ label, description, labelTooltip, optional, optionalLabel, moreInfoLabel, className }}>
      <Textarea
        {...textareaProps}
        name={field.name}
        value={field.state.value ?? ''}
        onValueChange={(value) => field.handleChange(value)}
        onBlur={field.handleBlur}
      />
    </FormItem>
  );
}
