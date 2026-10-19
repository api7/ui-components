import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Field, FieldError, FieldLabel, Switch } from '@api7/ui-components';

const meta = {
  title: 'Switch',
  component: Switch,
  args: {
    'aria-label': 'Enable feature',
    size: 'md',
    defaultChecked: false,
    disabled: false,
    readOnly: false,
    required: false,
    onCheckedChange: fn(),
  },
  argTypes: {
    'aria-label': { control: 'text', description: 'Accessible name when the switch is not paired with a FieldLabel.' },
    size: { control: 'inline-radio', options: ['sm', 'md'], description: 'Height and width of the switch track.' },
    checked: { control: 'boolean', description: 'Controlled checked state; pair with onCheckedChange to update it.' },
    defaultChecked: { control: 'boolean', description: 'Initial checked state for an uncontrolled switch.' },
    disabled: { control: 'boolean', description: 'Disables the switch.' },
    readOnly: { control: 'boolean', description: 'Prevents the user from toggling the switch.' },
    required: { control: 'boolean', description: 'Requires the switch to be on before submitting a form.' },
    name: { control: 'text', description: 'Name used when the switch is submitted in a form.' },
    value: { control: 'text', description: 'Value submitted when the switch is on.' },
    onCheckedChange: { control: false, description: 'Fired when the switch is activated or deactivated.' },
    inputRef: { control: false, description: 'Ref to the hidden native input element.' },
    render: { control: false, description: 'Replaces the rendered element or composes with another component.' },
    className: { control: false, description: 'Additional classes merged onto the switch.' },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(['md', 'sm'] as const).map((size) => (
        <div key={size} className="flex flex-col gap-3">
          <Field>
            <FieldLabel>
              <Switch size={size} /> {`${size}, off`}
            </FieldLabel>
          </Field>
          <Field>
            <FieldLabel>
              <Switch size={size} defaultChecked /> {`${size}, on`}
            </FieldLabel>
          </Field>
        </div>
      ))}
      <Field disabled>
        <FieldLabel>
          <Switch disabled /> Disabled
        </FieldLabel>
      </Field>
      <Field invalid>
        <FieldLabel>
          <Switch /> Invalid
        </FieldLabel>
        <FieldError match>This setting is required.</FieldError>
      </Field>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  play: async ({ args, canvas, userEvent, step }) => {
    const toggle = canvas.getByRole('switch', { name: 'Enable feature' });
    await step('Click toggles the switch on', async () => {
      await expect(toggle).not.toBeChecked();
      await userEvent.click(toggle);
      await expect(toggle).toBeChecked();
      await expect(args.onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    });
    await step('Space toggles the switch off', async () => {
      toggle.focus();
      await userEvent.keyboard(' ');
      await expect(toggle).not.toBeChecked();
      await expect(args.onCheckedChange).toHaveBeenCalledWith(false, expect.anything());
    });
  },
};
