'use client';

import { Checkbox, type CheckboxProps } from '@/components/checkbox/checkbox';
import { Field, FieldDescription, FieldError, FieldLabel, Fieldset, FieldsetLegend } from '@/components/field/field';
import { useFieldContext } from '@/components/form/form-context';
import { FormItem, type FormItemProps, LabelTooltip, OptionalMarker, useFieldState } from '@/components/form/form-item';
import { RadioGroup, RadioGroupItem } from '@/components/radio-group/radio-group';
import { Switch, type SwitchProps } from '@/components/switch/switch';
import { cn } from '@/lib/cn';
import { Field as FieldPrimitive } from '@base-ui/react/field';
import type { ReactNode } from 'react';

export type CheckboxFieldProps = Omit<FormItemProps, 'layout'> &
  Omit<CheckboxProps, 'name' | 'checked' | 'defaultChecked' | 'onCheckedChange' | 'onBlur' | 'className'>;

export function CheckboxField({
  label,
  description,
  labelTooltip,
  optional,
  optionalLabel,
  moreInfoLabel,
  className,
  ...checkboxProps
}: CheckboxFieldProps) {
  const field = useFieldContext<boolean>();
  return (
    <FormItem
      {...{ label, description, labelTooltip, optional, optionalLabel, moreInfoLabel, className }}
      layout="inline-start"
    >
      <Checkbox
        {...checkboxProps}
        name={field.name}
        checked={field.state.value ?? false}
        onCheckedChange={(checked) => field.handleChange(checked)}
        onBlur={field.handleBlur}
      />
    </FormItem>
  );
}

export type SwitchFieldProps = Omit<FormItemProps, 'layout'> &
  Omit<SwitchProps, 'name' | 'checked' | 'defaultChecked' | 'onCheckedChange' | 'onBlur' | 'className'>;

export function SwitchField({
  label,
  description,
  labelTooltip,
  optional,
  optionalLabel,
  moreInfoLabel,
  className,
  ...switchProps
}: SwitchFieldProps) {
  const field = useFieldContext<boolean>();
  return (
    <FormItem
      {...{ label, description, labelTooltip, optional, optionalLabel, moreInfoLabel, className }}
      layout="inline-end"
    >
      <Switch
        {...switchProps}
        name={field.name}
        checked={field.state.value ?? false}
        onCheckedChange={(checked) => field.handleChange(checked)}
        onBlur={field.handleBlur}
      />
    </FormItem>
  );
}

export type RadioGroupFieldProps = Omit<FormItemProps, 'layout'> & {
  options: ReadonlyArray<{ value: string; label: ReactNode; disabled?: boolean }>;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
};

export function RadioGroupField({
  label,
  description,
  labelTooltip,
  optional,
  optionalLabel,
  moreInfoLabel,
  className,
  options,
  disabled,
  orientation,
}: RadioGroupFieldProps) {
  const field = useFieldContext<string>();
  const { name, invalid, errors, touched, dirty } = useFieldState();
  return (
    <Field name={name} invalid={invalid} touched={touched} dirty={dirty} className={className} data-slot="form-item">
      <Fieldset>
        {label && (
          <div className="asu:flex asu:items-center asu:gap-1">
            <FieldsetLegend>
              {label}
              {optional && <OptionalMarker label={optionalLabel} />}
            </FieldsetLegend>
            {labelTooltip && <LabelTooltip content={labelTooltip} label={moreInfoLabel} />}
          </div>
        )}
        <RadioGroup
          value={field.state.value ?? null}
          onValueChange={(value) => field.handleChange(value as string)}
          onBlur={field.handleBlur}
          disabled={disabled}
          aria-orientation={orientation}
          className={cn(orientation === 'horizontal' && 'asu:flex-row asu:flex-wrap asu:gap-6')}
        >
          {options.map((option) => (
            // Field.Item keeps each option inside the outer Field, so the group shares its
            // invalid state, description and error.
            <FieldPrimitive.Item key={option.value} disabled={option.disabled}>
              <FieldLabel className="asu:font-normal">
                <RadioGroupItem value={option.value} /> {option.label}
              </FieldLabel>
            </FieldPrimitive.Item>
          ))}
        </RadioGroup>
      </Fieldset>
      {description && <FieldDescription>{description}</FieldDescription>}
      {invalid && (
        <FieldError match>
          {errors.map((message) => (
            <span key={message} className="asu:block">
              {message}
            </span>
          ))}
        </FieldError>
      )}
    </Field>
  );
}
