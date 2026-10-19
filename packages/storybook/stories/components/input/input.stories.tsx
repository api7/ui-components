import { Field, FieldError, FieldLabel, Input } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

const meta = {
  title: 'Input',
  component: Input,
  args: {
    'aria-label': 'Route name',
    placeholder: 'my-route',
    type: 'text',
    disabled: false,
    required: false,
    readOnly: false,
    defaultValue: '',
    onValueChange: fn(),
    onChange: fn(),
  },
  argTypes: {
    'aria-label': { control: 'text', description: 'Accessible name when the input is not paired with a FieldLabel.' },
    placeholder: { control: 'text', description: 'Placeholder text shown while the input is empty.' },
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'search', 'tel', 'url', 'number'],
      description: 'Native input type.',
    },
    disabled: { control: 'boolean', description: 'Disables the input.' },
    required: { control: 'boolean', description: 'Marks the input as required for native validation.' },
    readOnly: { control: 'boolean', description: 'Prevents editing while still allowing focus and selection.' },
    value: { control: 'text', description: 'Controlled value; pair with onValueChange to update it.' },
    defaultValue: { control: 'text', description: 'Initial value for an uncontrolled input.' },
    onValueChange: { control: false, description: 'Fired with the new string value on every change.' },
    onChange: { control: false, description: 'Native change event handler.' },
    render: { control: false, description: 'Replaces the rendered element or composes with another component.' },
    className: { control: false, description: 'Additional classes merged onto the input.' },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-x-10 gap-y-6">
      <Field>
        <FieldLabel>Default</FieldLabel>
        <Input />
      </Field>
      <Input aria-label="Default, no Field label" />

      <Field>
        <FieldLabel>Placeholder</FieldLabel>
        <Input placeholder="my-route" />
      </Field>
      <Input aria-label="Placeholder, no Field label" placeholder="my-route" />

      <Field>
        <FieldLabel>Filled</FieldLabel>
        <Input defaultValue="checkout-service" />
      </Field>
      <Input aria-label="Filled, no Field label" defaultValue="checkout-service" />

      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <Input defaultValue="cannot-edit" disabled />
      </Field>
      <Input aria-label="Disabled, no Field label" defaultValue="cannot-edit" disabled />

      <Field invalid>
        <FieldLabel>Invalid</FieldLabel>
        <Input />
        <FieldError match>Name is required.</FieldError>
      </Field>
      <Input aria-label="Invalid, no Field label" aria-invalid />
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  play: async ({ args, canvas, userEvent, step }) => {
    await step('Typing updates the value', async () => {
      const input = canvas.getByRole('textbox', { name: 'Route name' });
      await userEvent.type(input, 'api7');
      await expect(input).toHaveValue('api7');
      await expect(args.onValueChange).toHaveBeenCalled();
    });
  },
};
