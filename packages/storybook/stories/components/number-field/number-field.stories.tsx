import { Field, FieldDescription, FieldError, FieldLabel, NumberField } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

const meta = {
  title: 'NumberField',
  component: NumberField,
  args: {
    'aria-label': 'Retries',
    defaultValue: 3,
    min: 0,
    max: 10,
    step: 1,
    smallStep: 0.1,
    largeStep: 10,
    showStepper: false,
    disabled: false,
    readOnly: false,
    required: false,
    allowOutOfRange: false,
    allowWheelScrub: false,
    snapOnStep: false,
    onValueChange: fn(),
    onValueCommitted: fn(),
  },
  argTypes: {
    'aria-label': { control: 'text', description: 'Accessible name when not paired with a FieldLabel.' },
    placeholder: { control: 'text', description: 'Placeholder text shown while the field is empty.' },
    value: { control: 'number', description: 'Controlled numeric value; pair with onValueChange to update it.' },
    defaultValue: { control: 'number', description: 'Initial numeric value for an uncontrolled field.' },
    min: { control: 'number', description: 'Minimum allowed value.' },
    max: { control: 'number', description: 'Maximum allowed value.' },
    step: { control: 'number', description: 'Amount to increment or decrement per step.' },
    smallStep: { control: 'number', description: 'Step amount while the Alt key is held.' },
    largeStep: { control: 'number', description: 'Step amount while the Shift key is held.' },
    allowOutOfRange: {
      control: 'boolean',
      description: 'Allows typed values outside min/max instead of clamping on blur.',
    },
    allowWheelScrub: {
      control: 'boolean',
      description: 'Allows changing the value with the mouse wheel while focused.',
    },
    snapOnStep: { control: 'boolean', description: 'Snaps the value to the nearest step increment.' },
    disabled: { control: 'boolean', description: 'Disables the field.' },
    readOnly: { control: 'boolean', description: 'Prevents editing while still allowing focus.' },
    required: { control: 'boolean', description: 'Marks the field as required for native validation.' },
    showStepper: { control: 'boolean', description: 'Shows the vertical increment and decrement buttons.' },
    unit: { control: 'text', description: 'Unit rendered as an addon after the field, e.g. "s" or "ms".' },
    incrementLabel: { control: 'text', description: 'Accessible label for the increment button.' },
    decrementLabel: { control: 'text', description: 'Accessible label for the decrement button.' },
    name: { control: 'text', description: 'Name used when the field is submitted in a form.' },
    onValueChange: { control: false, description: 'Fired with the numeric value on every change.' },
    onValueCommitted: { control: false, description: 'Fired once the value is committed, e.g. on blur.' },
    locale: { control: false, description: 'Overrides the locale used to format the value.' },
    format: { control: false, description: 'Intl.NumberFormat options used to format the value.' },
    inputRef: { control: false, description: 'Ref to the hidden native input element.' },
    render: { control: false, description: 'Replaces the rendered element or composes with another component.' },
    className: { control: false, description: 'Additional classes merged onto the field.' },
  },
} satisfies Meta<typeof NumberField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-x-10 gap-y-6">
      <Field>
        <FieldLabel>Default</FieldLabel>
        <NumberField defaultValue={3} />
      </Field>
      <Field>
        <FieldLabel>Placeholder</FieldLabel>
        <NumberField placeholder="0" />
      </Field>
      <Field>
        <FieldLabel>Filled</FieldLabel>
        <NumberField defaultValue={42} />
      </Field>
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <NumberField defaultValue={3} disabled />
      </Field>
      <Field invalid>
        <FieldLabel>Invalid</FieldLabel>
        <NumberField min={0} max={10} />
        <FieldError match>A value between 0 and 10 is required.</FieldError>
      </Field>
      <Field>
        <FieldLabel>With stepper</FieldLabel>
        <NumberField defaultValue={3} min={0} max={10} showStepper />
      </Field>
      <Field>
        <FieldLabel>With unit</FieldLabel>
        <NumberField defaultValue={60} unit="s" />
      </Field>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const StepperAndUnit: Story = {
  render: () => (
    <Field>
      <FieldLabel>Connection</FieldLabel>
      <FieldDescription>Timeout for establishing a connection.</FieldDescription>
      <NumberField defaultValue={60} min={0} showStepper unit="s" />
    </Field>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  args: { showStepper: true, max: 100 },
  play: async ({ args, canvas, userEvent, step }) => {
    const input = canvas.getByRole('textbox', { name: 'Retries' });
    await step('Arrow key steps the value', async () => {
      input.focus();
      await userEvent.keyboard('{ArrowUp}');
      await expect(input).toHaveValue('4');
      await expect(args.onValueChange).toHaveBeenCalledWith(4, expect.anything());
    });
    await step('Stepper buttons increment then decrement', async () => {
      const increment = canvas.getByRole('button', { name: /^Increase$/ });
      const decrement = canvas.getByRole('button', { name: /^Decrease$/ });
      await userEvent.click(increment);
      await expect(input).toHaveValue('5');
      await userEvent.click(decrement);
      await expect(input).toHaveValue('4');
    });
    await step('Typing and blurring commits the value', async () => {
      await userEvent.clear(input);
      await userEvent.type(input, '42');
      await userEvent.tab();
      await expect(args.onValueCommitted).toHaveBeenCalledWith(42, expect.anything());
    });
  },
};
