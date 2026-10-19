'use client';

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxValue,
} from '@/components/combobox/combobox';
import { useFieldContext } from '@/components/form/form-context';
import { FormItem, type FormItemProps } from '@/components/form/form-item';
import { NumberField, type NumberFieldProps } from '@/components/number-field/number-field';
import { Select, SelectContent, type SelectProps, SelectTrigger, SelectValue } from '@/components/select/select';
import { type ReactNode, useRef } from 'react';

export type NumberFieldFieldProps = Omit<FormItemProps, 'layout'> &
  Omit<NumberFieldProps, 'name' | 'value' | 'defaultValue' | 'onValueChange' | 'onBlur' | 'className'>;

export function FormNumberField({
  label,
  description,
  labelTooltip,
  optional,
  optionalLabel,
  moreInfoLabel,
  className,
  ...numberFieldProps
}: NumberFieldFieldProps) {
  const field = useFieldContext<number | null>();
  return (
    <FormItem {...{ label, description, labelTooltip, optional, optionalLabel, moreInfoLabel, className }}>
      <NumberField
        {...numberFieldProps}
        name={field.name}
        value={field.state.value ?? null}
        onValueChange={(value) => field.handleChange(value)}
        onBlur={field.handleBlur}
      />
    </FormItem>
  );
}

export type SelectFieldProps = Omit<FormItemProps, 'layout'> &
  Pick<SelectProps, 'items' | 'multiple' | 'clearable' | 'disabled' | 'readOnly'> & {
    placeholder?: string;
    children: ReactNode;
  };

export function SelectField({
  label,
  description,
  labelTooltip,
  optional,
  optionalLabel,
  moreInfoLabel,
  className,
  items,
  multiple,
  clearable,
  disabled,
  readOnly,
  placeholder,
  children,
}: SelectFieldProps) {
  const field = useFieldContext<unknown>();
  // Opening the popup moves focus off the trigger; that blur is not the user leaving the
  // field, so it is ignored and the close handler marks the field blurred instead.
  const openRef = useRef(false);
  return (
    <FormItem {...{ label, description, labelTooltip, optional, optionalLabel, moreInfoLabel, className }}>
      <Select
        name={field.name}
        value={field.state.value ?? null}
        onValueChange={(value) => field.handleChange(value)}
        onOpenChange={(open) => {
          openRef.current = open;
          if (!open) field.handleBlur();
        }}
        items={items}
        multiple={multiple}
        clearable={clearable}
        disabled={disabled}
        readOnly={readOnly}
      >
        <SelectTrigger
          onBlur={() => {
            if (!openRef.current) field.handleBlur();
          }}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>{children}</SelectContent>
      </Select>
    </FormItem>
  );
}

/**
 * Mirror Base UI Combobox's defaults when the caller does not pass `itemToStringLabel` /
 * `itemToStringValue`: labels prefer an object's `label` field, values (also used as React keys)
 * prefer its `value` field, and anything else is stringified.
 */
function defaultItemToLabel(item: unknown): string {
  if (item && typeof item === 'object') {
    if ('label' in item) return String((item as { label: unknown }).label);
    if ('value' in item) return String((item as { value: unknown }).value);
  }
  return String(item);
}

function defaultItemToValue(item: unknown): string {
  if (item && typeof item === 'object') {
    if ('value' in item) return String((item as { value: unknown }).value);
    if ('label' in item) return String((item as { label: unknown }).label);
  }
  return String(item);
}

/**
 * The field value is the selected item (or, when `multiple`, the selected items) exactly as
 * Base UI Combobox reports it: pass objects and the form stores the object(s) you selected, or
 * use string items when the form should store plain strings.
 */
export interface ComboboxFieldProps<Item> extends Omit<FormItemProps, 'layout'> {
  items: readonly Item[];
  multiple?: boolean;
  placeholder?: string;
  disabled?: boolean;
  itemToStringLabel?: (item: Item) => string;
  itemToStringValue?: (item: Item) => string;
  children?: (item: Item) => ReactNode;
}

export function ComboboxField<Item>({
  label,
  description,
  labelTooltip,
  optional,
  optionalLabel,
  moreInfoLabel,
  className,
  items,
  multiple,
  placeholder,
  disabled,
  itemToStringLabel,
  itemToStringValue,
  children,
}: ComboboxFieldProps<Item>) {
  const field = useFieldContext<unknown>();
  const toLabel = itemToStringLabel ?? defaultItemToLabel;
  const toValue = itemToStringValue ?? defaultItemToValue;
  const renderItem =
    children ??
    ((item: Item) => (
      <ComboboxItem key={toValue(item)} value={item}>
        {toLabel(item)}
      </ComboboxItem>
    ));

  return (
    <FormItem {...{ label, description, labelTooltip, optional, optionalLabel, moreInfoLabel, className }}>
      <Combobox
        name={field.name}
        items={items}
        multiple={multiple}
        disabled={disabled}
        value={field.state.value ?? (multiple ? [] : null)}
        onValueChange={(value) => field.handleChange(value)}
        onOpenChange={(open) => {
          if (!open) field.handleBlur();
        }}
        itemToStringLabel={itemToStringLabel && ((item) => itemToStringLabel(item as Item))}
        itemToStringValue={itemToStringValue && ((item) => itemToStringValue(item as Item))}
      >
        {multiple ? (
          <ComboboxValue>
            {(value: Item[]) => (
              <ComboboxChips>
                {value.map((item) => (
                  <ComboboxChip key={toValue(item)} aria-label={toLabel(item)}>
                    {toLabel(item)}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput placeholder={placeholder} onBlur={field.handleBlur} />
              </ComboboxChips>
            )}
          </ComboboxValue>
        ) : (
          <ComboboxInput placeholder={placeholder} onBlur={field.handleBlur} />
        )}
        <ComboboxContent>{renderItem}</ComboboxContent>
      </Combobox>
    </FormItem>
  );
}
