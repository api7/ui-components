'use client';

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/field/field';
import { formatFieldErrors } from '@/components/form/errors';
import { useFieldContext } from '@/components/form/form-context';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/tooltip/tooltip';
import { useMessages } from '@/config/config-provider';
import { InfoIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export type FormItemLayout = 'stacked' | 'inline-end' | 'inline-start';

export interface FormItemProps {
  label?: ReactNode;
  description?: ReactNode;
  /** Info icon next to the label that shows this content in a tooltip. */
  labelTooltip?: ReactNode;
  /** Appends the "Optional" marker to the label. */
  optional?: boolean;
  optionalLabel?: string;
  moreInfoLabel?: string;
  className?: string;
  layout?: FormItemLayout;
}

/** Reads the bound field and returns what FormItem and controls need. */
export function useFieldState() {
  const field = useFieldContext<unknown>();
  const errors = formatFieldErrors(field.state.meta.errors);
  const touched = field.state.meta.isTouched;
  return { name: field.name, invalid: touched && errors.length > 0, errors, touched, dirty: field.state.meta.isDirty };
}

/** Appended inside a label so the accessible name reads "Name Optional". */
export function OptionalMarker({ label }: { label?: string }) {
  const messages = useMessages();
  return <span className="font-medium text-muted-foreground"> {label ?? messages.form.optional}</span>;
}

/** Info icon button next to a label; kept outside the label so clicking it does not focus the control. */
export function LabelTooltip({ content, label }: { content: ReactNode; label?: string }) {
  const messages = useMessages();
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={label ?? messages.form.moreInfo}
            className="inline-flex text-muted-foreground"
          />
        }
      >
        <InfoIcon className="size-3.5" />
      </TooltipTrigger>
      <TooltipContent>{content}</TooltipContent>
    </Tooltip>
  );
}

export function FormItem({
  label,
  description,
  labelTooltip,
  optional,
  optionalLabel,
  moreInfoLabel,
  className,
  layout = 'stacked',
  children,
}: FormItemProps & { children: ReactNode }) {
  const { name, invalid, errors, touched, dirty } = useFieldState();
  const labelRow = label && (
    <div className="flex items-center gap-1">
      <FieldLabel>
        {label}
        {optional && <OptionalMarker label={optionalLabel} />}
      </FieldLabel>
      {labelTooltip && <LabelTooltip content={labelTooltip} label={moreInfoLabel} />}
    </div>
  );

  return (
    <Field name={name} invalid={invalid} touched={touched} dirty={dirty} className={className} data-slot="form-item">
      {layout === 'stacked' ? (
        <>
          {labelRow}
          {children}
        </>
      ) : (
        <div className="flex flex-row items-center gap-2.5">
          {layout === 'inline-end' ? (
            <>
              {labelRow}
              {children}
            </>
          ) : (
            <>
              {children}
              {labelRow}
            </>
          )}
        </div>
      )}
      {description && <FieldDescription>{description}</FieldDescription>}
      {invalid && (
        <FieldError match>
          {errors.map((message) => (
            <span key={message} className="block">
              {message}
            </span>
          ))}
        </FieldError>
      )}
    </Field>
  );
}
