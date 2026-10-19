import { Field, FieldError, FieldLabel, Checkbox } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

const meta = {
  title: 'Checkbox',
  component: Checkbox,
  args: {
    'aria-label': 'Accept terms',
    defaultChecked: false,
    disabled: false,
    indeterminate: false,
    readOnly: false,
    required: false,
    onCheckedChange: fn(),
  },
  argTypes: {
    'aria-label': {
      control: 'text',
      description: 'Accessible name when the checkbox is not paired with a FieldLabel.',
    },
    checked: { control: 'boolean', description: 'Controlled checked state; pair with onCheckedChange to update it.' },
    defaultChecked: { control: 'boolean', description: 'Initial checked state for an uncontrolled checkbox.' },
    disabled: { control: 'boolean', description: 'Disables the checkbox.' },
    indeterminate: { control: 'boolean', description: 'Shows a mixed state instead of checked or unchecked.' },
    readOnly: { control: 'boolean', description: 'Prevents the user from toggling the checkbox.' },
    required: { control: 'boolean', description: 'Requires the checkbox to be checked before submitting a form.' },
    name: { control: 'text', description: 'Name used when the checkbox is submitted in a form.' },
    value: { control: 'text', description: 'Value submitted when the checkbox is checked.' },
    onCheckedChange: { control: false, description: 'Fired when the checkbox is ticked or unticked.' },
    inputRef: { control: false, description: 'Ref to the hidden native input element.' },
    render: { control: false, description: 'Replaces the rendered element or composes with another component.' },
    className: { control: false, description: 'Additional classes merged onto the checkbox.' },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Field>
        <FieldLabel>
          <Checkbox /> Unchecked
        </FieldLabel>
      </Field>
      <Field>
        <FieldLabel>
          <Checkbox defaultChecked /> Checked
        </FieldLabel>
      </Field>
      <Field>
        <FieldLabel>
          <Checkbox indeterminate /> Indeterminate
        </FieldLabel>
      </Field>
      <Field disabled>
        <FieldLabel>
          <Checkbox disabled /> Disabled
        </FieldLabel>
      </Field>
      <Field invalid>
        <FieldLabel>
          <Checkbox /> Invalid
        </FieldLabel>
        <FieldError match>You must accept the terms.</FieldError>
      </Field>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  play: async ({ args, canvas, userEvent, step }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'Accept terms' });
    await step('Click toggles the checkbox on', async () => {
      await expect(checkbox).not.toBeChecked();
      await userEvent.click(checkbox);
      await expect(checkbox).toBeChecked();
      await expect(args.onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    });
    await step('Space toggles the checkbox off', async () => {
      checkbox.focus();
      await userEvent.keyboard(' ');
      await expect(checkbox).not.toBeChecked();
      await expect(args.onCheckedChange).toHaveBeenCalledWith(false, expect.anything());
    });
  },
};
