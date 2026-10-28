import {
  Badge,
  DescriptionList,
  DescriptionListItem,
  DescriptionListLabel,
  DescriptionListValue,
  Switch,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type DescriptionListProps,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Info } from 'lucide-react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'DescriptionList',
  component: DescriptionList,
  args: {
    variant: 'default',
    columns: 1,
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['default', 'outline'],
      description:
        'The `default` variant has no borders. The `outline` variant reproduces the legacy console detail grid, with a border around every cell and a tinted label column.',
    },
    columns: {
      control: 'number',
      description:
        'How many label and value pairs sit on one row. A fractional value is rounded down, and one that is below 1 or not a number counts as 1.',
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[720px] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<DescriptionListProps>;

export default meta;
type Story = StoryObj<typeof meta>;

function Entry({ label, children, colSpan }: { label: string; children: React.ReactNode; colSpan?: number }) {
  return (
    <DescriptionListItem colSpan={colSpan}>
      <DescriptionListLabel>{label}</DescriptionListLabel>
      <DescriptionListValue>{children}</DescriptionListValue>
    </DescriptionListItem>
  );
}

export const Playground: Story = {
  render: (args) => (
    <DescriptionList {...args}>
      <Entry label="Name">Production gateway</Entry>
      <Entry label="Region">eu-west-1</Entry>
      <Entry label="Created at">2026-10-28 09:30:00</Entry>
      <Entry label="Status">Running</Entry>
    </DescriptionList>
  ),
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('[data-slot="description-list"]');
    await expect(root).toHaveAttribute('data-variant', 'default');
    await expect(within(canvasElement).getAllByRole('term')).toHaveLength(4);
    await expect(within(canvasElement).getAllByRole('definition')).toHaveLength(4);
  },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {(['default', 'outline'] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-2">
          <span className="text-sm font-medium text-muted-foreground">{variant}</span>
          <DescriptionList variant={variant}>
            <Entry label="Name">Production gateway</Entry>
            <Entry label="Region">eu-west-1</Entry>
            <Entry label="Created at">2026-10-28 09:30:00</Entry>
            <Entry label="Status">Running</Entry>
          </DescriptionList>
        </div>
      ))}
    </div>
  ),
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement }) => {
    const roots = canvasElement.querySelectorAll('[data-slot="description-list"]');
    await expect([...roots].map((root) => root.getAttribute('data-variant'))).toEqual(['default', 'outline']);
  },
};

export const TwoColumns: Story = {
  args: { variant: 'outline', columns: 2 },
  render: (args) => (
    <DescriptionList {...args}>
      <Entry label="Name">Production gateway</Entry>
      <Entry label="Region">eu-west-1</Entry>
      <Entry label="Version">3.9.1</Entry>
      <Entry label="Status">Running</Entry>
      <Entry label="Owner">Platform team</Entry>
      <Entry label="Created at">2026-10-28 09:30:00</Entry>
    </DescriptionList>
  ),
  play: async ({ canvasElement }) => {
    const [first, second, third] = [...canvasElement.querySelectorAll('[data-slot="description-list-item"]')].map(
      (item) => item.getBoundingClientRect()
    );
    await expect(second.top).toBe(first.top);
    await expect(third.top).toBeGreaterThan(first.top);
  },
};

export const ColSpan: Story = {
  args: { variant: 'outline', columns: 2 },
  render: (args) => (
    <DescriptionList {...args}>
      <Entry label="ID" colSpan={2}>
        0d1c7a54-6a3b-4f9a-a7f0-2c3b8f5e9a10
      </Entry>
      <Entry label="Name">Production gateway</Entry>
      <Entry label="Region">eu-west-1</Entry>
      <Entry label="Public URL" colSpan={2}>
        https://gateway.example.com
      </Entry>
      <Entry label="Owner">Platform team</Entry>
    </DescriptionList>
  ),
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('[data-slot="description-list"]') as HTMLElement;
    const first = canvasElement.querySelector('[data-slot="description-list-item"]') as HTMLElement;
    await expect(Math.abs(first.getBoundingClientRect().width - list.clientWidth)).toBeLessThan(1);
  },
};

export const WithTooltip: Story = {
  args: { variant: 'outline' },
  render: (args) => (
    <DescriptionList {...args}>
      <DescriptionListItem>
        <DescriptionListLabel>
          SSL Verify
          <Tooltip>
            <TooltipTrigger aria-label="About SSL Verify" className="ml-1 inline-flex align-middle">
              <Info className="size-4" />
            </TooltipTrigger>
            <TooltipContent>Verify the certificate of the upstream server.</TooltipContent>
          </Tooltip>
        </DescriptionListLabel>
        <DescriptionListValue>Enabled</DescriptionListValue>
      </DescriptionListItem>
      <Entry label="Timeout">30 seconds</Entry>
    </DescriptionList>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'About SSL Verify' })).toHaveFocus();
    await waitFor(() =>
      expect(within(document.body).getByText('Verify the certificate of the upstream server.')).toBeVisible()
    );
  },
};

export const RichValues: Story = {
  args: { variant: 'outline' },
  render: (args) => (
    <DescriptionList {...args}>
      <Entry label="Enabled">
        <Switch aria-label="Enabled" checked disabled />
      </Entry>
      <Entry label="Status">
        <Badge>Active</Badge>
      </Entry>
      <Entry label="Token">{'4f9a7c1e'.repeat(12)}</Entry>
      <Entry label="Description">
        A longer description that wraps over several lines so the value cell grows with its content instead of clipping
        it, which is what the legacy console detail pages rely on for rich text.
      </Entry>
      <Entry label="Body">
        <pre className="m-0 overflow-x-auto text-xs">{`{\n  "name": "production-gateway",\n  "retries": 3\n}`}</pre>
      </Entry>
    </DescriptionList>
  ),
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('[data-slot="description-list"]') as HTMLElement;
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    await expect(within(canvasElement).getByText('Active')).toBeVisible();
  },
};
