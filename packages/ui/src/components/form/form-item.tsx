'use client';

import { LabeledField, type LabeledFieldLayout, type LabeledFieldProps } from '@/components/field/labeled-field';
import { formatFieldErrors } from '@/components/form/errors';
import { useFieldContext } from '@/components/form/form-context';
import type { ReactNode } from 'react';

export type FormItemLayout = LabeledFieldLayout;

export type FormItemProps = Pick<
  LabeledFieldProps,
  'label' | 'description' | 'labelTooltip' | 'optional' | 'optionalLabel' | 'moreInfoLabel' | 'className' | 'layout'
>;

/** Reads the bound field and returns what FormItem and controls need. */
export function useFieldState() {
  const field = useFieldContext<unknown>();
  const errors = formatFieldErrors(field.state.meta.errors);
  const touched = field.state.meta.isTouched;
  return { name: field.name, invalid: touched && errors.length > 0, errors, touched, dirty: field.state.meta.isDirty };
}

/** LabeledField bound to the TanStack Form field around it. */
export function FormItem(props: FormItemProps & Pick<LabeledFieldProps, 'group'> & { children: ReactNode }) {
  return <LabeledField {...props} {...useFieldState()} />;
}
