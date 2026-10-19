import { Button, toast } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';

const TOAST_TYPES = ['success', 'info', 'warning', 'error', 'loading'] as const;
type ToastType = (typeof TOAST_TYPES)[number];

interface PlaygroundArgs {
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
  onShow: () => void;
}

const meta = {
  title: 'Toast',
  args: {
    type: 'success',
    title: 'Saved',
    description: 'Your changes have been saved.',
    duration: undefined,
    onShow: fn(),
  },
  argTypes: {
    type: { control: 'select', options: TOAST_TYPES, description: 'Visual style and icon of the toast.' },
    title: { control: 'text', description: 'Toast title.' },
    description: { control: 'text', description: 'Optional supporting text shown below the title.' },
    duration: {
      control: 'number',
      description:
        'Auto-dismiss delay in ms. Defaults to 15000 for error, 3000 for success/info/warning, 0 (no auto-dismiss) for loading.',
    },
    onShow: { control: false, description: 'Fired when the trigger button is clicked.' },
  },
  render: (args) => (
    <Button
      onClick={() => {
        args.onShow();
        toast[args.type](args.title, { description: args.description, duration: args.duration });
      }}
    >
      Show toast
    </Button>
  ),
} satisfies Meta<PlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {TOAST_TYPES.map((type) => (
        <Button
          key={type}
          variant="outline"
          onClick={() => toast[type](`${type} toast`, { description: 'Supporting description text.', duration: 60000 })}
        >
          {`Show ${type} toast`}
        </Button>
      ))}
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  args: { title: 'Interaction toast', duration: 60000 },
  play: async ({ args, canvas, canvasElement, userEvent, step }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Show toast' });

    await step('Clicking the trigger shows the toast', async () => {
      await userEvent.click(trigger);
      await expect(args.onShow).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(body.getByText('Interaction toast')).toBeVisible());
    });

    await step('Clicking the close button dismisses the toast', async () => {
      const toastContainer = body.getByText('Interaction toast').closest('[data-slot="toast"]') as HTMLElement;
      // Base UI keeps the close button aria-hidden until the toast region is expanded by hover or
      // focus, so hover the toast first, as a pointer user would before reaching the button.
      await userEvent.hover(toastContainer);
      const closeButton = await waitFor(() => within(toastContainer).getByRole('button', { name: 'Close' }));
      await userEvent.click(closeButton);
      await waitFor(() => expect(body.queryByText('Interaction toast')).not.toBeInTheDocument());
    });
  },
};
