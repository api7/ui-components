import {
  Field,
  FieldError,
  FieldLabel,
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';

interface SelectPlaygroundArgs {
  'aria-label': string;
  placeholder: string;
  disabled: boolean;
  multiple: boolean;
  clearable: boolean;
  optionCount: number;
  onValueChange: (value: unknown) => void;
}

const OPTIONS = ['HTTP', 'gRPC', 'WebSocket', 'TCP', 'UDP', 'HTTP/2', 'HTTP/3', 'MQTT'];

const meta = {
  title: 'Select',
  component: SelectContent,
  args: {
    'aria-label': 'Protocol',
    placeholder: 'Choose a protocol',
    disabled: false,
    multiple: false,
    clearable: false,
    optionCount: 3,
    onValueChange: fn(),
  },
  argTypes: {
    'aria-label': { control: 'text', description: 'Accessible name when not paired with a FieldLabel.' },
    placeholder: { control: 'text', description: 'Placeholder shown by SelectValue before a value is chosen.' },
    disabled: { control: 'boolean', description: 'Disables the trigger.' },
    multiple: { control: 'boolean', description: 'Allows selecting more than one option.' },
    clearable: { control: 'boolean', description: 'Shows a clear button in the trigger once a value is selected.' },
    optionCount: {
      control: { type: 'number', min: 1, max: OPTIONS.length },
      description: 'Number of options rendered in the dropdown.',
    },
    onValueChange: { control: false, description: 'Fired when the selected value changes.' },
  },
  render: (args) => (
    <div className="w-64">
      <Select
        disabled={args.disabled}
        multiple={args.multiple}
        clearable={args.clearable}
        onValueChange={args.onValueChange}
      >
        <SelectTrigger aria-label={args['aria-label']}>
          <SelectValue placeholder={args.placeholder} />
        </SelectTrigger>
        <SelectContent>
          {OPTIONS.slice(0, args.optionCount).map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  ),
} satisfies Meta<SelectPlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  // The open examples are non-modal so they do not lock the docs page. Base UI's non-modal
  // focus guards are aria-hidden but focusable by design (they redirect focus immediately),
  // so they are left out of the accessibility scan.
  parameters: {
    controls: { disable: true },
    a11y: { context: { exclude: ['[data-base-ui-focus-guard]'] } },
  },
  render: () => (
    <div className="flex flex-wrap gap-16 p-16">
      <Field className="w-56">
        <FieldLabel>Default</FieldLabel>
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
            <SelectItem value="gRPC">gRPC</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field className="w-56">
        <FieldLabel>Selected</FieldLabel>
        <Select defaultValue="gRPC">
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
            <SelectItem value="gRPC">gRPC</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field disabled className="w-56">
        <FieldLabel>Disabled</FieldLabel>
        <Select disabled defaultValue="HTTP">
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
            <SelectItem value="gRPC">gRPC</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field invalid className="w-56">
        <FieldLabel>Invalid</FieldLabel>
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
            <SelectItem value="gRPC">gRPC</SelectItem>
          </SelectContent>
        </Select>
        <FieldError match>Protocol is required.</FieldError>
      </Field>
      <Field className="w-56">
        <FieldLabel>Grouped</FieldLabel>
        <Select open modal={false}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectGroupLabel>Text based</SelectGroupLabel>
              <SelectItem value="HTTP">HTTP</SelectItem>
              <SelectItem value="MQTT">MQTT</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectGroupLabel>Binary</SelectGroupLabel>
              <SelectItem value="gRPC">gRPC</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Field className="w-56">
        <FieldLabel>Long list, scrolls at 300px</FieldLabel>
        <Select open modal={false}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            {OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field className="w-56">
        <FieldLabel>Multiple</FieldLabel>
        <Select multiple defaultValue={['HTTP', 'gRPC']}>
          <SelectTrigger>
            <SelectValue placeholder="Choose protocols" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
            <SelectItem value="gRPC">gRPC</SelectItem>
            <SelectItem value="MQTT">MQTT</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field className="w-56">
        <FieldLabel>Value differs from label (items)</FieldLabel>
        <Select items={{ http: 'HTTP', grpc: 'gRPC' }} defaultValue="http">
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="http">HTTP</SelectItem>
            <SelectItem value="grpc">gRPC</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field className="w-56">
        <FieldLabel>Clearable</FieldLabel>
        <Select clearable defaultValue="HTTP">
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
            <SelectItem value="gRPC">gRPC</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  ),
};

export const Interactions: Story = {
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('combobox', { name: 'Protocol' });

    await step('Mouse selection updates the trigger text', async () => {
      await userEvent.click(trigger);
      await expect(body.findByRole('listbox')).resolves.toBeVisible();
      await userEvent.click(await body.findByRole('option', { name: 'gRPC' }));
      await waitFor(() => expect(trigger).toHaveTextContent('gRPC'));
    });

    await step('Keyboard selection moves the highlight and confirms with Enter', async () => {
      await userEvent.click(trigger);
      await expect(body.findByRole('listbox')).resolves.toBeVisible();
      await waitFor(() => expect(body.getByRole('option', { name: 'gRPC' })).toHaveAttribute('data-highlighted'));
      await waitFor(() => expect(body.getByRole('listbox').contains(document.activeElement)).toBe(true));
      await userEvent.keyboard('{ArrowUp}');
      await waitFor(() => expect(body.getByRole('option', { name: 'HTTP' })).toHaveAttribute('data-highlighted'));
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(trigger).toHaveTextContent('HTTP'));
    });

    await step('FieldLabel names the trigger', async () => {
      await expect(trigger).toHaveAccessibleName('Protocol');
    });
  },
  render: () => (
    <Field className="w-64">
      <FieldLabel>Protocol</FieldLabel>
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Choose a protocol" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="HTTP">HTTP</SelectItem>
          <SelectItem value="gRPC">gRPC</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  ),
};
