import {
  Input,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
  LabeledField,
  type FieldProps,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';

type FieldPlaygroundArgs = FieldProps & {
  label: string;
  description?: string;
  error?: string;
};

const meta = {
  title: 'Field',
  component: Field,
  args: {
    label: 'Route name',
    description: 'Unique within the gateway group.',
    error: 'Name is required.',
    invalid: false,
    disabled: false,
    name: 'route-name',
  },
  argTypes: {
    label: { control: 'text', description: 'Text of the FieldLabel.' },
    description: { control: 'text', description: 'Text of the FieldDescription.' },
    error: { control: 'text', description: 'Text of the FieldError, shown while the field is invalid.' },
    invalid: { control: 'boolean', description: 'Marks the field invalid and reveals the FieldError.' },
    disabled: { control: 'boolean', description: 'Disables the field and the control inside it.' },
    name: { control: 'text', description: 'Name used when the field is submitted in a form.' },
    validate: { control: false, description: 'Custom validation function; returns error message(s) or nothing.' },
    render: { control: false, description: 'Replaces the rendered element or composes with another component.' },
    className: { control: false, description: 'Additional classes merged onto the field.' },
  },
  render: (args) => (
    <Field invalid={args.invalid} disabled={args.disabled} name={args.name}>
      <FieldLabel>{args.label}</FieldLabel>
      <Input placeholder="my-route" />
      {args.description ? <FieldDescription>{args.description}</FieldDescription> : null}
      <FieldError match={args.invalid}>{args.error}</FieldError>
    </Field>
  ),
} satisfies Meta<FieldPlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-6">
      <Field>
        <FieldLabel>Default</FieldLabel>
        <Input placeholder="my-route" />
        <FieldDescription>Unique within the gateway group.</FieldDescription>
      </Field>
      <Field invalid>
        <FieldLabel>Invalid</FieldLabel>
        <Input />
        <FieldError match>Name is required.</FieldError>
      </Field>
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <Input value="disabled-value" />
        <FieldDescription>Cannot be edited in this state.</FieldDescription>
      </Field>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const FieldsetGroup: Story = {
  render: () => (
    <Fieldset>
      <FieldsetLegend>Upstream</FieldsetLegend>
      <Field>
        <FieldLabel>Host</FieldLabel>
        <Input placeholder="upstream.example.com" />
      </Field>
      <Field>
        <FieldLabel>Port</FieldLabel>
        <Input placeholder="443" />
      </Field>
    </Fieldset>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Field>
        <FieldLabel>Route name</FieldLabel>
        <Input placeholder="my-route" />
      </Field>
      <Field invalid>
        <FieldLabel>Confirm route name</FieldLabel>
        <Input />
        <FieldError match>Name is required.</FieldError>
      </Field>
    </div>
  ),
  parameters: { controls: { disable: true } },
  play: async ({ canvas, userEvent, step }) => {
    await step('Clicking the label focuses the control', async () => {
      const label = canvas.getByText('Route name');
      await userEvent.click(label);
      const input = canvas.getByRole('textbox', { name: 'Route name' });
      await expect(input).toHaveFocus();
    });
    await step('Invalid field shows its error', async () => {
      const input = canvas.getByRole('textbox', { name: 'Confirm route name' });
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await expect(canvas.getByText('Name is required.')).toBeVisible();
    });
  },
};

// The field state lives in plain React state here. A form library other than TanStack Form,
// such as react-hook-form through useController, passes its state in the same way.
function LabeledRouteName() {
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);
  const errors = value ? [] : ['Name is required.'];
  return (
    <LabeledField
      label="Route name"
      labelTooltip="Unique within the gateway group."
      description="Lowercase letters, digits and hyphens."
      name="route-name"
      invalid={touched && errors.length > 0}
      touched={touched}
      errors={errors}
    >
      <Input placeholder="my-route" value={value} onValueChange={setValue} onBlur={() => setTouched(true)} />
    </LabeledField>
  );
}

export const Labeled: Story = {
  render: () => (
    <div className="flex w-72 flex-col gap-6">
      <LabeledRouteName />
      <LabeledField label="Description" optional>
        <Input />
      </LabeledField>
    </div>
  ),
  parameters: { controls: { disable: true } },
  play: async ({ canvas, userEvent, step }) => {
    const input = canvas.getByRole('textbox', { name: 'Route name' });
    await step('Leaving the empty field shows its error', async () => {
      await userEvent.click(input);
      await userEvent.tab();
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await expect(canvas.getByText('Name is required.')).toBeVisible();
    });
    await step('Typing a name clears the error', async () => {
      await userEvent.type(input, 'my-route');
      await expect(input).not.toHaveAttribute('aria-invalid');
    });
    await step('The optional field reads its marker in the label', async () => {
      await expect(canvas.getByRole('textbox', { name: /Description\s+Optional/ })).toBeVisible();
    });
  },
};
