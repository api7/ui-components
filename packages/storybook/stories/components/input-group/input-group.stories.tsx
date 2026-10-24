import { Button, Field, FieldError, FieldLabel, Input, InputGroup, InputGroupAddon } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

const meta = {
  title: 'InputGroup',
  component: InputGroup,
  argTypes: {
    className: { control: false, description: 'Additional classes merged onto the group.' },
    children: { control: false, description: 'An Input, then a Button or an InputGroupAddon, in any order.' },
  },
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithButton: Story = {
  args: { className: 'max-w-md' },
  render: (args) => (
    <InputGroup {...args}>
      <Input
        aria-label="Token"
        readOnly
        defaultValue="a7pat-BoJNZU4MrIlrk04ncNsTdbVkMUP2PnFlQBOhuCbu4rQ"
        className="font-mono"
      />
      <Button variant="outline">Copy</Button>
    </InputGroup>
  ),
};

export const WithAddons: Story = {
  args: { className: 'max-w-md' },
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupAddon>https://</InputGroupAddon>
      <Input aria-label="Host" defaultValue="gateway" />
      <InputGroupAddon>.example.com</InputGroupAddon>
    </InputGroup>
  ),
};

export const WithButtonInAddon: Story = {
  args: { className: 'max-w-md' },
  render: (args) => (
    <InputGroup {...args}>
      <Input
        aria-label="Token"
        readOnly
        defaultValue="a7pat-BoJNZU4MrIlrk04ncNsTdbVkMUP2PnFlQBOhuCbu4rQ"
        className="font-mono"
      />
      <InputGroupAddon>
        <Button variant="ghost">Copy</Button>
      </InputGroupAddon>
    </InputGroup>
  ),
};

export const ButtonVariants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <InputGroup>
        <Input aria-label="Search, outline" placeholder="Search routes" />
        <Button variant="outline">Search</Button>
      </InputGroup>
      <InputGroup>
        <Input aria-label="Search, primary" placeholder="Search routes" />
        <Button>Search</Button>
      </InputGroup>
      <InputGroup>
        <Input aria-label="Search, secondary" placeholder="Search routes" />
        <Button variant="secondary">Search</Button>
      </InputGroup>
    </div>
  ),
};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <InputGroup>
        <Input aria-label="Disabled" defaultValue="cannot-edit" disabled />
        <Button variant="outline" disabled>
          Copy
        </Button>
      </InputGroup>
      <Field invalid>
        <FieldLabel>Invalid</FieldLabel>
        <InputGroup>
          <Input defaultValue="not-a-url" />
          <Button variant="outline">Check</Button>
        </InputGroup>
        <FieldError match>The address is not valid.</FieldError>
      </Field>
    </div>
  ),
};

export const Interactions: Story = {
  args: { className: 'max-w-md' },
  render: (args) => (
    <InputGroup {...args}>
      <Input aria-label="Search" placeholder="Search routes" />
      <Button variant="outline" onClick={fn()}>
        Search
      </Button>
    </InputGroup>
  ),
  play: async ({ canvas, userEvent, step }) => {
    await step('The field takes text and the button can be pressed', async () => {
      const field = canvas.getByRole('textbox', { name: 'Search' });
      await userEvent.type(field, 'api7');
      await expect(field).toHaveValue('api7');
      await userEvent.click(canvas.getByRole('button', { name: 'Search' }));
    });
  },
};
