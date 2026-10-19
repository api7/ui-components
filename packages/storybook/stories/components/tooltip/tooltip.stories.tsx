import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Tooltip, TooltipContent, TooltipTrigger, type TooltipContentProps } from '@api7/ui-components';

interface TooltipPlaygroundArgs {
  content: string;
  side: TooltipContentProps['side'];
  align: TooltipContentProps['align'];
  sideOffset: number;
  delay: number;
  onOpenChange: (open: boolean) => void;
}

const meta = {
  title: 'Tooltip',
  component: TooltipContent,
  args: {
    content: 'Saved to your workspace',
    side: 'top',
    align: undefined,
    sideOffset: 6,
    delay: 300,
    onOpenChange: fn(),
  },
  argTypes: {
    content: { control: 'text', description: 'Text rendered inside the tooltip popup.' },
    side: {
      control: 'inline-radio',
      options: ['top', 'right', 'bottom', 'left'],
      description: 'Side of the trigger the tooltip is positioned against.',
    },
    align: {
      control: 'inline-radio',
      options: [undefined, 'start', 'center', 'end'],
      description: 'Alignment of the tooltip along that side.',
    },
    sideOffset: { control: 'number', description: 'Gap in pixels between the trigger and the tooltip.' },
    delay: { control: 'number', description: 'Milliseconds to hover the trigger before the tooltip opens.' },
    onOpenChange: { control: false, description: 'Fired when the tooltip opens or closes.' },
  },
  render: (args) => (
    <Tooltip onOpenChange={args.onOpenChange}>
      <TooltipTrigger delay={args.delay} className="text-sm text-foreground underline underline-offset-4">
        Hover or focus me
      </TooltipTrigger>
      <TooltipContent side={args.side} align={args.align} sideOffset={args.sideOffset}>
        {args.content}
      </TooltipContent>
    </Tooltip>
  ),
} satisfies Meta<TooltipPlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-16 p-16">
      {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
        <div key={side} className="flex flex-col items-center gap-2">
          <span className="text-sm text-muted-foreground">{side}</span>
          <Tooltip open>
            <TooltipTrigger className="text-sm text-foreground underline underline-offset-4">
              {`Anchor (${side})`}
            </TooltipTrigger>
            <TooltipContent side={side}>{`Tooltip on the ${side}`}</TooltipContent>
          </Tooltip>
        </div>
      ))}
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">long text wraps</span>
        <Tooltip open>
          <TooltipTrigger className="text-sm text-foreground underline underline-offset-4">Anchor</TooltipTrigger>
          <TooltipContent>
            This tooltip has enough text to wrap across multiple lines while staying inside its max width.
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  play: async ({ args, canvas, canvasElement, userEvent, step }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Hover or focus me' });

    await step('Focusing the trigger opens the tooltip', async () => {
      expect(body.queryByText('Saved to your workspace')).not.toBeInTheDocument();
      trigger.focus();
      await expect(body.findByText('Saved to your workspace')).resolves.toBeVisible();
      await expect(args.onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    });

    await step('Escape closes the tooltip', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body.queryByText('Saved to your workspace')).not.toBeInTheDocument());
      await expect(args.onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    });
  },
};
