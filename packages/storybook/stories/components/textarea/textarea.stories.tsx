import { Field, FieldError, FieldLabel, Textarea } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

const meta = {
  title: 'Textarea',
  component: Textarea,
  args: {
    'aria-label': 'Description',
    placeholder: 'Describe this route',
    rows: 3,
    disabled: false,
    required: false,
    readOnly: false,
    autoFocus: false,
    defaultValue: '',
    onValueChange: fn(),
    onChange: fn(),
  },
  argTypes: {
    'aria-label': {
      control: 'text',
      description: 'Accessible name when the textarea is not paired with a FieldLabel.',
    },
    placeholder: { control: 'text', description: 'Placeholder text shown while the textarea is empty.' },
    rows: { control: 'number', description: 'Native rows attribute controlling the visible height.' },
    disabled: { control: 'boolean', description: 'Disables the textarea.' },
    required: { control: 'boolean', description: 'Marks the textarea as required for native validation.' },
    readOnly: { control: 'boolean', description: 'Prevents editing while still allowing focus and selection.' },
    autoFocus: { control: 'boolean', description: 'Focuses the textarea on mount.' },
    value: { control: 'text', description: 'Controlled value; pair with onValueChange to update it.' },
    defaultValue: { control: 'text', description: 'Initial value for an uncontrolled textarea.' },
    onValueChange: { control: false, description: 'Fired with the new string value on every change.' },
    onChange: { control: false, description: 'Native change event handler; also fires for a controlled value.' },
    className: { control: false, description: 'Additional classes merged onto the textarea.' },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-x-10 gap-y-6">
      <Field>
        <FieldLabel>Default</FieldLabel>
        <Textarea />
      </Field>
      <Field>
        <FieldLabel>Placeholder</FieldLabel>
        <Textarea placeholder="Describe this route" />
      </Field>
      <Field>
        <FieldLabel>Filled</FieldLabel>
        <Textarea defaultValue="Routes traffic to the checkout service." />
      </Field>
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <Textarea disabled value="Cannot be edited in this state." />
      </Field>
      <Field invalid>
        <FieldLabel>Invalid</FieldLabel>
        <Textarea />
        <FieldError match>A description is required.</FieldError>
      </Field>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  play: async ({ args, canvas, userEvent, step }) => {
    await step('Typing updates the value', async () => {
      const textarea = canvas.getByRole('textbox', { name: 'Description' });
      await userEvent.type(textarea, 'api7');
      await expect(textarea).toHaveValue('api7');
      await expect(args.onValueChange).toHaveBeenCalled();
    });
  },
};
