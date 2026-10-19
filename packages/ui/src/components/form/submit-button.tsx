'use client';

import { Button, type ButtonProps } from '@/components/button/button';
import { useFormContext } from '@/components/form/form-context';

export type SubmitButtonProps = Omit<ButtonProps, 'type' | 'loading'>;

export function SubmitButton(props: SubmitButtonProps) {
  const form = useFormContext();
  return (
    <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting] as const}>
      {([canSubmit, isSubmitting]) => (
        <Button {...props} type="submit" loading={isSubmitting} disabled={props.disabled || !canSubmit} />
      )}
    </form.Subscribe>
  );
}
