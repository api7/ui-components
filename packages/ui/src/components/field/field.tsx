'use client';

import { cn } from '@/lib/cn';
import { Field as FieldPrimitive } from '@base-ui/react/field';
import { Fieldset as FieldsetPrimitive } from '@base-ui/react/fieldset';

type WithClassName<P> = Omit<P, 'className'> & { className?: string };

export type FieldProps = WithClassName<FieldPrimitive.Root.Props>;
export type FieldLabelProps = WithClassName<FieldPrimitive.Label.Props>;
export type FieldDescriptionProps = WithClassName<FieldPrimitive.Description.Props>;
export type FieldErrorProps = WithClassName<FieldPrimitive.Error.Props>;
export type FieldsetProps = WithClassName<FieldsetPrimitive.Root.Props>;
export type FieldsetLegendProps = WithClassName<FieldsetPrimitive.Legend.Props>;

function Field({ className, ...props }: FieldProps) {
  return (
    <FieldPrimitive.Root className={cn('asu:flex asu:flex-col asu:gap-1.5', className)} {...props} data-slot="field" />
  );
}

function FieldLabel({ className, ...props }: FieldLabelProps) {
  return (
    <FieldPrimitive.Label
      className={cn(
        'asu:inline-flex asu:items-center asu:gap-2 asu:text-sm asu:leading-5 asu:font-medium asu:text-foreground asu:data-disabled:text-muted-foreground',
        className
      )}
      {...props}
      data-slot="field-label"
    />
  );
}

function FieldDescription({ className, ...props }: FieldDescriptionProps) {
  return (
    <FieldPrimitive.Description
      className={cn('asu:text-sm asu:text-muted-foreground', className)}
      {...props}
      data-slot="field-description"
    />
  );
}

// `match` decides visibility: pass the same boolean given to the enclosing Field's `invalid`
// prop (`match={invalid}`) to show the error exactly while the field is invalid; `match`
// alone (true) always shows the message regardless of validity, and omitting it defers to
// native constraint validation instead of the `invalid` prop.
function FieldError({ className, ...props }: FieldErrorProps) {
  return (
    <FieldPrimitive.Error
      className={cn('asu:text-sm asu:text-destructive-text', className)}
      {...props}
      data-slot="field-error"
    />
  );
}

function Fieldset({ className, ...props }: FieldsetProps) {
  return (
    <FieldsetPrimitive.Root
      className={cn('asu:m-0 asu:flex asu:flex-col asu:gap-3 asu:border-0 asu:p-0', className)}
      {...props}
      data-slot="fieldset"
    />
  );
}

function FieldsetLegend({ className, ...props }: FieldsetLegendProps) {
  return (
    <FieldsetPrimitive.Legend
      className={cn('asu:mb-1 asu:text-sm asu:font-medium asu:text-foreground', className)}
      {...props}
      data-slot="fieldset-legend"
    />
  );
}

export { Field, FieldDescription, FieldError, FieldLabel, Fieldset, FieldsetLegend };
