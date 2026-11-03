import { Badge, Button, ConfigProvider } from '@api7/ui-components';
import { FAMILIES } from '@api7/ui-components/tokens';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

const LONG_LABEL =
  'This label is intentionally long enough to exceed the five hundred pixel maximum width of a badge and demonstrate its truncation behavior';

const meta = {
  title: 'Badge',
  component: Badge,
  args: {
    color: 'gray',
    dot: false,
    children: 'Badge',
  },
  argTypes: {
    color: {
      control: 'select',
      options: FAMILIES,
      description: 'Palette family used for the background and text color.',
    },
    dot: {
      control: 'boolean',
      description: 'Shows a small leading dot in the current text color.',
    },
    children: { control: 'text', description: 'Label rendered inside the badge; truncates past 500px.' },
    onRemove: { control: false, description: 'Shows a remove button. Update the selected value in this callback.' },
    removeLabel: {
      control: 'text',
      description: 'Accessible name of the remove button, including the label being removed.',
    },
    disabled: { control: 'boolean', description: 'Disables the remove button without hiding it.' },
    className: { control: false, description: 'Additional classes merged onto the badge.' },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Without dot</span>
        <div className="flex flex-wrap items-center gap-2">
          {FAMILIES.map((family) => (
            <Badge key={family} color={family}>
              {family}
            </Badge>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">With dot</span>
        <div className="flex flex-wrap items-center gap-2">
          {FAMILIES.map((family) => (
            <Badge key={family} color={family} dot>
              {family}
            </Badge>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Long label truncates at 500px</span>
        <Badge color="blue">{LONG_LABEL}</Badge>
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

function SelectedTags() {
  const [labels, setLabels] = useState(['Production', 'Staging', 'Development']);
  return (
    <div className="flex flex-col items-start gap-4">
      <div role="group" aria-label="Selected environments" className="flex flex-wrap gap-2">
        {labels.map((label) => (
          <Badge
            key={label}
            color="blue"
            onRemove={() => setLabels((previous) => previous.filter((item) => item !== label))}
          >
            {label}
          </Badge>
        ))}
        {labels.length === 0 && <span className="text-sm text-muted-foreground">No environments selected</span>}
      </div>
      <Button variant="outline" size="sm" onClick={() => setLabels(['Production', 'Staging', 'Development'])}>
        Reset
      </Button>
    </div>
  );
}

export const Removable: Story = {
  render: () => <SelectedTags />,
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Production' }));
    await expect(canvas.queryByText('Production')).not.toBeInTheDocument();
    const staging = canvas.getByRole('button', { name: 'Remove Staging' });
    staging.focus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.queryByText('Staging')).not.toBeInTheDocument();
    canvas.getByRole('button', { name: 'Remove Development' }).focus();
    await userEvent.keyboard(' ');
    await expect(canvas.getByText('No environments selected')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(canvas.getByRole('button', { name: 'Remove Production' })).toBeInTheDocument();
  },
};

export const RemovalStates: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap gap-2">
        {FAMILIES.map((family) => (
          <Badge key={family} color={family} onRemove={() => {}}>
            {family}
          </Badge>
        ))}
      </div>
      <Badge color="green" dot onRemove={() => {}}>
        Healthy
      </Badge>
      <Badge color="blue" disabled onRemove={() => {}}>
        Required environment
      </Badge>
      <Badge color="blue" className="max-w-64" onRemove={() => {}}>
        {LONG_LABEL}
      </Badge>
      <Badge color="purple" onRemove={() => {}} removeLabel="Remove release v1.0">
        Release <strong>v1.0</strong>
      </Badge>
      <ConfigProvider locale="zh-CN">
        <Badge color="blue" onRemove={() => {}}>
          生产环境
        </Badge>
      </ConfigProvider>
    </div>
  ),
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Remove Required environment' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Remove release v1.0' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: '移除 生产环境' })).toBeInTheDocument();
  },
};
