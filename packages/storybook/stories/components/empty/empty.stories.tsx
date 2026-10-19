import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileText } from 'lucide-react';

type EmptyPlaygroundArgs = {
  title: string;
  description: string;
  media: 'none' | 'default' | 'icon';
  withAction: boolean;
};

const meta = {
  title: 'Empty',
  component: Empty,
  args: {
    title: 'No invoices yet',
    description: 'Invoices appear here after your first billing period closes.',
    media: 'icon',
    withAction: false,
  },
  argTypes: {
    title: { control: 'text', description: 'Text of the EmptyTitle.' },
    description: { control: 'text', description: 'Text of the EmptyDescription.' },
    media: {
      control: 'select',
      options: ['none', 'default', 'icon'],
      description:
        'The media slot. `default` is the 76px illustration slot of the legacy empty card. `icon` is a shadcn convention with no legacy counterpart: an icon in a small muted rounded square.',
    },
    withAction: { control: 'boolean', description: 'Renders an EmptyContent with a button.' },
  },
  render: (args) => (
    <Empty>
      <EmptyHeader>
        {args.media === 'icon' && (
          <EmptyMedia variant="icon">
            <FileText />
          </EmptyMedia>
        )}
        {args.media === 'default' && (
          <EmptyMedia>
            <FileText strokeWidth={1} />
          </EmptyMedia>
        )}
        <EmptyTitle>{args.title}</EmptyTitle>
        <EmptyDescription>{args.description}</EmptyDescription>
      </EmptyHeader>
      {args.withAction && (
        <EmptyContent>
          <Button variant="outline">Contact support</Button>
        </EmptyContent>
      )}
    </Empty>
  ),
} satisfies Meta<EmptyPlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Text only</EmptyTitle>
          <EmptyDescription>No media and no action.</EmptyDescription>
        </EmptyHeader>
      </Empty>
      <Empty>
        <EmptyHeader>
          <EmptyMedia>
            <FileText strokeWidth={1} />
          </EmptyMedia>
          <EmptyTitle>Default media</EmptyTitle>
          <EmptyDescription>A 76px illustration slot, as in the legacy empty card.</EmptyDescription>
        </EmptyHeader>
      </Empty>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileText />
          </EmptyMedia>
          <EmptyTitle>Icon media</EmptyTitle>
          <EmptyDescription>
            An icon in a muted rounded square. This variant has no legacy counterpart.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline">Contact support</Button>
        </EmptyContent>
      </Empty>
    </div>
  ),
  parameters: { controls: { disable: true } },
};
