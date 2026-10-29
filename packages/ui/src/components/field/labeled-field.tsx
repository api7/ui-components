'use client';

import { Field, FieldDescription, FieldError, FieldLabel, Fieldset, FieldsetLegend } from '@/components/field/field';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/tooltip/tooltip';
import { useMessages } from '@/config/config-provider';
import { InfoIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export type LabeledFieldLayout = 'stacked' | 'inline-end' | 'inline-start';

export interface LabeledFieldProps {
  label?: ReactNode;
  description?: ReactNode;
  /** Info icon next to the label that shows this content in a tooltip. */
  labelTooltip?: ReactNode;
  /** Appends the "Optional" marker to the label. */
  optional?: boolean;
  optionalLabel?: string;
  moreInfoLabel?: string;
  className?: string;
  layout?: LabeledFieldLayout;
  /**
   * Renders a fieldset whose legend is the label, for a group of controls such as radio
   * buttons. Only the stacked layout applies to a group.
   */
  group?: boolean;
  /** Name of the field, given to the control inside it. */
  name?: string;
  /** Marks the field and its control invalid and shows the errors. */
  invalid?: boolean;
  touched?: boolean;
  dirty?: boolean;
  /** Messages shown under the field while it is invalid. */
  errors?: readonly string[];
  children: ReactNode;
}

/** Appended inside a label so the accessible name reads "Name Optional". */
function OptionalMarker({ label }: { label?: string }) {
  const messages = useMessages();
  return <span className="font-medium text-muted-foreground"> {label ?? messages.form.optional}</span>;
}

/** Info icon button next to a label; kept outside the label so clicking it does not focus the control. */
function LabelTooltip({ content, label }: { content: ReactNode; label?: string }) {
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

/**
 * A form row: label, optional marker, label tooltip, control, description and errors. It
 * takes the field state as props, so any form library or plain React state can drive it.
 */
export function LabeledField({
  label,
  description,
  labelTooltip,
  optional,
  optionalLabel,
  moreInfoLabel,
  className,
  layout = 'stacked',
  group = false,
  name,
  invalid = false,
  touched,
  dirty,
  errors = [],
  children,
}: LabeledFieldProps) {
  const Label = group ? FieldsetLegend : FieldLabel;
  const labelRow = label && (
    <div className="flex items-center gap-1">
      <Label>
        {label}
        {optional && <OptionalMarker label={optionalLabel} />}
      </Label>
      {labelTooltip && <LabelTooltip content={labelTooltip} label={moreInfoLabel} />}
    </div>
  );

  let body: ReactNode;
  if (group) {
    body = (
      <Fieldset>
        {labelRow}
        {children}
      </Fieldset>
    );
  } else if (layout === 'stacked') {
    body = (
      <>
        {labelRow}
        {children}
      </>
    );
  } else {
    body = (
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
    );
  }

  return (
    <Field name={name} invalid={invalid} touched={touched} dirty={dirty} className={className} data-slot="form-item">
      {body}
      {description && <FieldDescription>{description}</FieldDescription>}
      {invalid && errors.length > 0 && (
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
