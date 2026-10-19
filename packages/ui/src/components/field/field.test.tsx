import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Input } from '@/components/input/input';
import { Textarea } from '@/components/textarea/textarea';
import { Field, FieldDescription, FieldError, FieldLabel, Fieldset, FieldsetLegend } from './field';

describe('Field', () => {
  it('labels an Input and describes it', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>Route name</FieldLabel>
        <Input placeholder="my-route" />
        <FieldDescription>Unique within the gateway group.</FieldDescription>
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Route name' });
    await expect.element(input).toHaveClass('asu:h-8', 'asu:rounded-sm', 'asu:border-input');
    await expect.element(input).toHaveAccessibleDescription('Unique within the gateway group.');
  });

  it('labels a Textarea', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>Description</FieldLabel>
        <Textarea />
      </Field>,
    );
    await expect.element(screen.getByRole('textbox', { name: 'Description' })).toBeInTheDocument();
  });

  it('shows the error only while the field is marked invalid', async () => {
    function Harness() {
      const [invalid, setInvalid] = useState(false);
      return (
        <Field invalid={invalid}>
          <FieldLabel>Name</FieldLabel>
          <Input />
          <FieldError match={invalid}>Name is required.</FieldError>
          <button type="button" onClick={() => setInvalid((value) => !value)}>
            Toggle
          </button>
        </Field>
      );
    }
    const screen = await render(<Harness />);
    const input = screen.getByRole('textbox', { name: 'Name' });

    await expect.element(input).not.toHaveAttribute('aria-invalid');
    await expect.element(screen.getByText('Name is required.')).not.toBeInTheDocument();

    await screen.getByRole('button', { name: 'Toggle' }).click();
    await expect.element(input).toHaveAttribute('aria-invalid', 'true');
    await expect.element(screen.getByText('Name is required.')).toBeVisible();

    await screen.getByRole('button', { name: 'Toggle' }).click();
    await expect.element(input).not.toHaveAttribute('aria-invalid');
    await expect.element(screen.getByText('Name is required.')).not.toBeInTheDocument();
  });

  it('groups related fields with a legend', async () => {
    const screen = await render(
      <Fieldset>
        <FieldsetLegend>Upstream</FieldsetLegend>
        <Field>
          <FieldLabel>Host</FieldLabel>
          <Input />
        </Field>
      </Fieldset>,
    );
    await expect.element(screen.getByRole('group', { name: 'Upstream' })).toBeInTheDocument();
  });
});
