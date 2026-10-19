import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { Field, FieldLabel, Fieldset, FieldsetLegend } from '@/components/field/field';
import { RadioGroup, RadioGroupItem } from './radio-group';

describe('RadioGroup', () => {
  it('selects one radio in a group', async () => {
    const screen = await render(
      <Fieldset render={<RadioGroup defaultValue="http" />}>
        <FieldsetLegend>Scheme</FieldsetLegend>
        <Field>
          <FieldLabel>
            <RadioGroupItem value="http" /> HTTP
          </FieldLabel>
        </Field>
        <Field>
          <FieldLabel>
            <RadioGroupItem value="https" /> HTTPS
          </FieldLabel>
        </Field>
      </Fieldset>,
    );
    await expect.element(screen.getByRole('radio', { name: 'HTTP', exact: true })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: 'HTTPS', exact: true }));
    await expect.element(screen.getByRole('radio', { name: 'HTTPS', exact: true })).toBeChecked();
    await expect.element(screen.getByRole('radio', { name: 'HTTP', exact: true })).not.toBeChecked();
  });

  it('keeps the radio group data-slot when composed as a Fieldset render target', async () => {
    const screen = await render(
      <Fieldset render={<RadioGroup defaultValue="http" />}>
        <FieldsetLegend>Scheme</FieldsetLegend>
        <Field>
          <FieldLabel>
            <RadioGroupItem value="http" /> HTTP
          </FieldLabel>
        </Field>
      </Fieldset>,
    );
    // `Fieldset` and `RadioGroup` render as the same DOM node here: Base UI merges
    // Fieldset's own generated props onto the `render` target. The innermost, actually
    // rendered component (RadioGroup) owns the identity of that node, so its own
    // `data-slot="radio-group"` must win over Fieldset's `data-slot="fieldset"`.
    await expect
      .element(screen.getByRole('radiogroup', { name: 'Scheme', exact: true }))
      .toHaveAttribute('data-slot', 'radio-group');
  });
});
