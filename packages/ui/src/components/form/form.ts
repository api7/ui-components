'use client';

import { DatePickerField, DateRangePickerField } from '@/components/form/date-fields';
import { fieldContext, formContext } from '@/components/form/form-context';
import { LazyComboboxField, LazyFormNumberField, LazySelectField } from '@/components/form/lazy-field-components';
import { SubmitButton } from '@/components/form/submit-button';
import { TextareaField, TextField } from '@/components/form/text-field';
import { CheckboxField, RadioGroupField, SwitchField } from '@/components/form/toggle-fields';
import { createFormHook } from '@tanstack/react-form';

/**
 * The field components registered with `useAppForm` by default. Extend them with your own
 * fields by spreading this into a new `createFormHook` call:
 *
 * ```tsx
 * import { createFormHook } from '@tanstack/react-form';
 * import { fieldContext, formContext, fieldComponents, formComponents } from '@api7/ui-components/form';
 *
 * const { useAppForm } = createFormHook({
 *   fieldContext,
 *   formContext,
 *   fieldComponents: { ...fieldComponents, MyField },
 *   formComponents,
 * });
 * ```
 */
export const fieldComponents = {
  TextField,
  TextareaField,
  NumberField: LazyFormNumberField,
  SelectField: LazySelectField,
  ComboboxField: LazyComboboxField,
  DatePickerField,
  DateRangePickerField,
  CheckboxField,
  SwitchField,
  RadioGroupField,
};

export const formComponents = { SubmitButton };

export const { useAppForm, withForm, withFieldGroup } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents,
  formComponents,
});
