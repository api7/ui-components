'use client';

import { type ComponentType, lazy, Suspense } from 'react';
import type {
  ComboboxField as ComboboxFieldImpl,
  FormNumberField as FormNumberFieldImpl,
  SelectField as SelectFieldImpl,
} from '@/components/form/choice-fields';
import { Skeleton } from '@/components/skeleton/skeleton';

// Select, combobox and number field are the heaviest Base UI parts a form can use. The default
// field registry loads them on demand, so a form made only of text fields does not download them.
// Each wrapper keeps the Suspense boundary inside the field, so consumers need none of their own.
function loadOnDemand<Props extends object>(load: () => Promise<{ default: ComponentType<Props> }>) {
  const Lazy = lazy(load);
  return function OnDemandField(props: Props) {
    return (
      <Suspense fallback={<Skeleton className="asu:h-8 asu:w-full" />}>
        <Lazy {...(props as Props & React.JSX.IntrinsicAttributes)} />
      </Suspense>
    );
  };
}

export const LazySelectField = loadOnDemand<Parameters<typeof SelectFieldImpl>[0]>(() =>
  import('@/components/form/choice-fields').then((m) => ({ default: m.SelectField })),
);

export const LazyFormNumberField = loadOnDemand<Parameters<typeof FormNumberFieldImpl>[0]>(() =>
  import('@/components/form/choice-fields').then((m) => ({ default: m.FormNumberField })),
);

type ComboboxFieldProps = Parameters<typeof ComboboxFieldImpl<unknown>>[0];

export const LazyComboboxField = loadOnDemand<ComboboxFieldProps>(() =>
  import('@/components/form/choice-fields').then((m) => ({
    default: m.ComboboxField as ComponentType<ComboboxFieldProps>,
  })),
) as typeof ComboboxFieldImpl;
