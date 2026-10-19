import type { Meta, StoryObj } from '@storybook/react-vite';
import { Separator } from '@api7/ui-components';

const meta = {
  title: 'Separator',
  component: Separator,
  args: {
    orientation: 'horizontal',
  },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
      description: 'Axis the separator is drawn along.',
    },
    render: { control: false, description: 'Replaces the rendered element or composes with another component.' },
    className: { control: false, description: 'Additional classes merged onto the separator.' },
  },
  render: (args) => (
    <div className={args.orientation === 'vertical' ? 'flex h-8 items-center gap-2' : 'flex flex-col gap-2'}>
      {args.orientation === 'vertical' ? (
        <>
          <span className="text-sm text-foreground">Left</span>
          <Separator {...args} />
          <span className="text-sm text-foreground">Right</span>
        </>
      ) : (
        <>
          <span className="text-sm text-foreground">Above</span>
          <Separator {...args} />
          <span className="text-sm text-foreground">Below</span>
        </>
      )}
    </div>
  ),
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Horizontal, between stacked text</span>
        <div>
          <p className="text-sm text-foreground">Section above</p>
          <Separator className="my-2" />
          <p className="text-sm text-foreground">Section below</p>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Vertical, between inline text</span>
        <div className="flex h-8 items-center gap-2">
          <span className="text-sm text-foreground">Left</span>
          <Separator orientation="vertical" />
          <span className="text-sm text-foreground">Right</span>
        </div>
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
};
