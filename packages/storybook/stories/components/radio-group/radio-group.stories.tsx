import {
  Field,
  FieldError,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
  RadioGroup,
  RadioGroupItem,
  type RadioGroupProps,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

type RadioGroupPlaygroundArgs = RadioGroupProps & {
  legend: string;
  options: RadioOption[];
  orientation: 'vertical' | 'horizontal';
};

const DEFAULT_OPTIONS: RadioOption[] = [
  { value: 'http', label: 'HTTP' },
  { value: 'https', label: 'HTTPS' },
  { value: 'grpc', label: 'gRPC', disabled: true },
];

const meta = {
  title: 'RadioGroup',
  component: RadioGroup,
  args: {
    legend: 'Scheme',
    options: DEFAULT_OPTIONS,
    orientation: 'vertical',
    defaultValue: 'http',
    disabled: false,
    readOnly: false,
    required: false,
    onValueChange: fn(),
  },
  argTypes: {
    legend: { control: 'text', description: 'Text of the FieldsetLegend wrapping the group.' },
    options: { control: 'object', description: 'Radio choices rendered inside the group.' },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
      description: 'Layout direction of the composed radio items.',
    },
    value: { control: 'text', description: 'Controlled selected value; pair with onValueChange to update it.' },
    defaultValue: { control: 'text', description: 'Initially selected value for an uncontrolled group.' },
    disabled: { control: 'boolean', description: 'Disables every radio in the group.' },
    readOnly: { control: 'boolean', description: 'Prevents selecting a different radio.' },
    required: { control: 'boolean', description: 'Requires a selection before submitting a form.' },
    name: { control: 'text', description: 'Name used when the group is submitted in a form.' },
    onValueChange: { control: false, description: 'Fired with the newly selected value.' },
    inputRef: { control: false, description: 'Ref to the hidden native input element.' },
    render: { control: false, description: 'Replaces the rendered element or composes with another component.' },
    className: { control: false, description: 'Additional classes merged onto the group.' },
  },
  render: (args) => {
    const { legend, options, orientation, ...radioGroupProps } = args;
    return (
      <Fieldset render={<RadioGroup {...radioGroupProps} />}>
        <FieldsetLegend>{legend}</FieldsetLegend>
        <div className={orientation === 'horizontal' ? 'flex flex-row gap-6' : 'flex flex-col gap-2'}>
          {options.map((option) => (
            <Field key={option.value}>
              <FieldLabel>
                <RadioGroupItem value={option.value} disabled={option.disabled} /> {option.label}
              </FieldLabel>
            </Field>
          ))}
        </div>
      </Fieldset>
    );
  },
} satisfies Meta<RadioGroupPlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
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
        <Field disabled>
          <FieldLabel>
            <RadioGroupItem value="grpc" disabled /> gRPC
          </FieldLabel>
        </Field>
      </Fieldset>
      <Fieldset render={<RadioGroup />}>
        <FieldsetLegend>Scheme, invalid</FieldsetLegend>
        <Field invalid>
          <FieldLabel>
            <RadioGroupItem value="http" /> HTTP
          </FieldLabel>
          <FieldLabel>
            <RadioGroupItem value="https" /> HTTPS
          </FieldLabel>
          <FieldError match>Choose a scheme.</FieldError>
        </Field>
      </Fieldset>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  play: async ({ args, canvas, userEvent, step }) => {
    await step('Arrow keys move the selection', async () => {
      const httpRadio = canvas.getByRole('radio', { name: /^HTTP$/ });
      httpRadio.focus();
      await userEvent.keyboard('{ArrowDown}');
      await expect(canvas.getByRole('radio', { name: /^HTTPS$/ })).toBeChecked();
      await expect(args.onValueChange).toHaveBeenCalledWith('https', expect.anything());
    });
  },
};
