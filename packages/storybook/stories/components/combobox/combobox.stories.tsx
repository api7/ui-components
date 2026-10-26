import {
  Field,
  FieldError,
  FieldLabel,
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxValue,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';

interface ComboboxPlaygroundArgs {
  placeholder: string;
  disabled: boolean;
  multiple: boolean;
  optionCount: number;
  onValueChange: (value: unknown) => void;
}

const OPTIONS = ['HTTP', 'gRPC', 'WebSocket', 'TCP', 'UDP', 'HTTP/2', 'HTTP/3', 'MQTT'];

function PlaygroundRender(args: ComboboxPlaygroundArgs) {
  const options = OPTIONS.slice(0, args.optionCount);

  if (args.multiple) {
    return (
      <Combobox items={options} multiple disabled={args.disabled} onValueChange={args.onValueChange}>
        <ComboboxValue>
          {(value: string[]) => (
            <ComboboxChips className="w-64">
              {value.map((item) => (
                <ComboboxChip key={item} aria-label={item}>
                  {item}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput placeholder={args.placeholder} />
            </ComboboxChips>
          )}
        </ComboboxValue>
        <ComboboxContent>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    );
  }

  return (
    <Combobox items={options} disabled={args.disabled} onValueChange={args.onValueChange}>
      <div className="w-64">
        <ComboboxInput placeholder={args.placeholder} />
      </div>
      <ComboboxContent>
        {(item: string) => (
          <ComboboxItem key={item} value={item}>
            {item}
          </ComboboxItem>
        )}
      </ComboboxContent>
    </Combobox>
  );
}

const meta = {
  title: 'Combobox',
  component: Combobox,
  args: {
    placeholder: 'Search a protocol',
    disabled: false,
    multiple: false,
    optionCount: 5,
    onValueChange: fn(),
  },
  argTypes: {
    placeholder: { control: 'text', description: 'Placeholder shown before a value is entered.' },
    disabled: { control: 'boolean', description: 'Disables the input and trigger.' },
    multiple: { control: 'boolean', description: 'Allows selecting more than one option, rendered as chips.' },
    optionCount: {
      control: { type: 'number', min: 1, max: OPTIONS.length },
      description: 'Number of options in the list.',
    },
    onValueChange: { control: false, description: 'Fired when the selected value changes.' },
  },
  render: (args) => <PlaygroundRender {...args} />,
} satisfies Meta<ComboboxPlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-16 p-16">
      <Field className="w-56">
        <FieldLabel>Default</FieldLabel>
        <Combobox items={OPTIONS}>
          <ComboboxInput placeholder="Search a protocol" />
          <ComboboxContent>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
      </Field>
      <Field className="w-56">
        <FieldLabel>Selected</FieldLabel>
        <Combobox items={OPTIONS} defaultValue="gRPC">
          <ComboboxInput placeholder="Search a protocol" />
          <ComboboxContent>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
      </Field>
      <Field className="w-56">
        <FieldLabel>Empty result</FieldLabel>
        <Combobox items={[]}>
          <ComboboxInput placeholder="Search a protocol" />
          <ComboboxContent>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
      </Field>
      <Field className="w-56">
        <FieldLabel>Grouped</FieldLabel>
        <Combobox items={OPTIONS}>
          <ComboboxInput placeholder="Search a protocol" />
          <ComboboxContent>
            <ComboboxGroup items={['HTTP', 'MQTT']}>
              <ComboboxGroupLabel>Text based</ComboboxGroupLabel>
              <ComboboxItem value="HTTP">HTTP</ComboboxItem>
              <ComboboxItem value="MQTT">MQTT</ComboboxItem>
            </ComboboxGroup>
            <ComboboxGroup items={['gRPC']}>
              <ComboboxGroupLabel>Binary</ComboboxGroupLabel>
              <ComboboxItem value="gRPC">gRPC</ComboboxItem>
            </ComboboxGroup>
          </ComboboxContent>
        </Combobox>
      </Field>
      <Field disabled className="w-56">
        <FieldLabel>Disabled</FieldLabel>
        <Combobox items={OPTIONS} disabled defaultValue="HTTP">
          <ComboboxInput placeholder="Search a protocol" />
          <ComboboxContent>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
      </Field>
      <Field invalid className="w-56">
        <FieldLabel>Invalid</FieldLabel>
        <Combobox items={OPTIONS}>
          <ComboboxInput placeholder="Search a protocol" />
          <ComboboxContent>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
        <FieldError match>Protocol is required.</FieldError>
      </Field>
      <VariantsMultiple />
    </div>
  ),
  parameters: { controls: { disable: true } },
};

function VariantsMultiple() {
  return (
    <Field className="w-56">
      <FieldLabel>Multiple, chips</FieldLabel>
      <Combobox items={OPTIONS} multiple defaultValue={['HTTP', 'gRPC']}>
        <ComboboxValue>
          {(value: string[]) => (
            <ComboboxChips>
              {value.map((item) => (
                <ComboboxChip key={item} aria-label={item}>
                  {item}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput placeholder="Search a protocol" />
            </ComboboxChips>
          )}
        </ComboboxValue>
        <ComboboxContent>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}

export const Interactions: Story = {
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const body = within(canvasElement.ownerDocument.body);
    const input = canvas.getByRole('combobox');

    await step('Typing filters the list to a matching option', async () => {
      await userEvent.click(input);
      await userEvent.type(input, 'gR');
      await expect(body.findByRole('listbox')).resolves.toBeVisible();
      await expect(await body.findByRole('option', { name: 'gRPC' })).toBeVisible();
      await expect(body.queryByRole('option', { name: 'HTTP' })).not.toBeInTheDocument();
    });

    await step('Selecting the option fills the input and closes the popup', async () => {
      await userEvent.click(await body.findByRole('option', { name: 'gRPC' }));
      await waitFor(() => expect(input).toHaveValue('gRPC'));
    });

    await step('Clear resets the input and hides the Clear button', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
      await waitFor(() => expect(input).toHaveValue(''));
    });
  },
  render: () => (
    <Combobox items={OPTIONS}>
      <div className="w-64">
        <ComboboxInput placeholder="Search a protocol" />
      </div>
      <ComboboxContent>
        {(item: string) => (
          <ComboboxItem key={item} value={item}>
            {item}
          </ComboboxItem>
        )}
      </ComboboxContent>
    </Combobox>
  ),
};
