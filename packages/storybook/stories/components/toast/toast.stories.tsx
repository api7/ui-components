import {
  Button,
  ConfigProvider,
  Toaster,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  toast,
  type ToastPosition,
  type ToastType,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';

const TOAST_TYPES = ['success', 'info', 'warning', 'error', 'loading'] as const;
const TOAST_POSITIONS = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const;

interface PlaygroundArgs {
  position: ToastPosition;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
  onShow: () => void;
}

const meta = {
  title: 'Toast',
  parameters: { toaster: false, docs: { story: { inline: false, height: 640 } } },
  args: {
    position: 'top-right',
    type: 'success',
    title: 'Saved',
    description: 'Your changes have been saved.',
    duration: undefined,
    onShow: fn(),
  },
  argTypes: {
    position: {
      control: 'select',
      options: TOAST_POSITIONS,
      description: 'Viewport position of the notification stack.',
    },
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
    <>
      <Toaster position={args.position} />
      <Button
        onClick={() => {
          args.onShow();
          toast[args.type](args.title, { description: args.description, duration: args.duration });
        }}
      >
        Show toast
      </Button>
    </>
  ),
} satisfies Meta<PlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <>
      <Toaster />
      <div className="flex flex-wrap gap-3">
        {TOAST_TYPES.map((type) => (
          <Button
            key={type}
            variant="outline"
            onClick={() =>
              toast[type](`${type} toast`, { description: 'Supporting description text.', duration: 60000 })
            }
          >
            {`Show ${type} toast`}
          </Button>
        ))}
      </div>
    </>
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

function PlacementExample({ position = 'top-right' }: { position?: ToastPosition }) {
  return (
    <>
      <Toaster position={position} />
      <Button
        onClick={() => {
          toast.dismiss();
          toast.info('First notification', {
            description: 'Older notifications move away from the selected edge.',
            duration: 0,
          });
          toast.success('Second notification', { description: 'Notifications remain fully expanded.', duration: 0 });
          toast.warning('Newest notification', {
            description: 'New notifications appear nearest the selected edge.',
            duration: 0,
          });
        }}
      >
        Show stacked notifications
      </Button>
    </>
  );
}

export const Placements: Story = {
  args: { position: 'top-center' },
  render: (args) => <PlacementExample position={args.position} />,
  parameters: {
    controls: { include: ['position'] },
    docs: {
      description: {
        story: 'Choose any of the six positions with the position control, then show the notification stack.',
      },
    },
  },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show stacked notifications' }));
    const region = within(canvasElement.ownerDocument.body).getByRole('region', { name: 'Notifications' });
    await waitFor(() => expect(within(region).getByText('Newest notification')).toBeVisible());
    const bounds = region.getBoundingClientRect();
    const viewport = canvasElement.ownerDocument.defaultView!;
    if (args.position.endsWith('left')) expect(bounds.left).toBe(16);
    else if (args.position.endsWith('right')) expect(viewport.innerWidth - bounds.right).toBe(16);
    else expect(bounds.left + bounds.width / 2).toBe(viewport.innerWidth / 2);
    if (args.position.startsWith('top')) expect(bounds.top).toBe(16);
    else expect(viewport.innerHeight - bounds.bottom).toBe(16);
  },
};

export const DefaultPlacement: Story = {
  render: () => <PlacementExample />,
  parameters: { controls: { disable: true } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show stacked notifications' }));
    const region = within(canvasElement.ownerDocument.body).getByRole('region', { name: 'Notifications' });
    await waitFor(() => expect(within(region).getByText('Newest notification')).toBeVisible());
    expect(within(region).getByText('Newest notification').getBoundingClientRect().top).toBeLessThan(
      within(region).getByText('First notification').getBoundingClientRect().top
    );
  },
};

export const BottomPlacement: Story = {
  render: () => <PlacementExample position="bottom-right" />,
  parameters: { controls: { disable: true } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show stacked notifications' }));
    const region = within(canvasElement.ownerDocument.body).getByRole('region', { name: 'Notifications' });
    await waitFor(() => expect(within(region).getByText('Newest notification')).toBeVisible());
    expect(within(region).getByText('Newest notification').getBoundingClientRect().top).toBeGreaterThan(
      within(region).getByText('First notification').getBoundingClientRect().top
    );
  },
};

export const Customized: Story = {
  render: () => (
    <>
      <Toaster
        position="bottom-right"
        slotProps={{
          viewport: { className: 'w-120', 'data-testid': 'custom-notifications' },
          root: ({ type }) => ({
            swipeDirection: [],
            className: `rounded-xl border bg-background p-4 pr-12 wrap-anywhere ${type === 'error' ? 'border-destructive' : 'border-border'}`,
          }),
          icon: { className: 'size-5' },
          title: ({ type }) => ({
            className: `text-base font-semibold ${type === 'error' ? 'text-destructive-text' : 'text-foreground'}`,
          }),
          description: { className: 'mt-1 text-muted-foreground' },
          close: {
            className: 'top-2 right-2 size-8',
            render: (props) => (
              <Tooltip>
                <TooltipTrigger render={<Button {...props} variant="ghost" size="icon" />} />
                <TooltipContent positionerProps={{ style: { zIndex: 1020 } }}>Dismiss notification</TooltipContent>
              </Tooltip>
            ),
          },
        }}
      />
      <Button
        onClick={() => {
          toast.dismiss();
          toast.success('Your workspace settings have been saved', {
            description: 'Changes are available to everyone in the workspace.',
            duration: 0,
          });
          toast.warning('This resource name is unusually long', {
            description:
              'https://example.com/resources/a-very-long-resource-name-without-spaces-that-wraps-within-the-notification',
            duration: 0,
          });
          toast.error('The export could not be completed', {
            description: 'Check your connection and try again. Swipe dismissal is disabled for these notifications.',
            duration: 0,
          });
        }}
      >
        Show customized notifications
      </Button>
    </>
  ),
  parameters: { controls: { disable: true } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show customized notifications' }));
    const body = within(canvasElement.ownerDocument.body);
    const region = body.getByRole('region', { name: 'Notifications' });
    await waitFor(() => expect(within(region).getByText('The export could not be completed')).toBeVisible());
    const notification = within(region)
      .getByText('The export could not be completed')
      .closest('[data-slot="toast"]') as HTMLElement;
    await userEvent.hover(notification);
    const close = within(notification).getByLabelText('Close');
    await userEvent.hover(close);
    await waitFor(() => expect(body.getByText('Dismiss notification')).toBeVisible());
    const tooltip = body.getByText('Dismiss notification');
    const bounds = tooltip.getBoundingClientRect();
    expect(
      tooltip.contains(
        canvasElement.ownerDocument.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
      )
    ).toBe(true);
    await userEvent.click(close);
    await waitFor(() =>
      expect(within(region).queryByText('The export could not be completed')).not.toBeInTheDocument()
    );
  },
};

export const Localized: Story = {
  render: () => (
    <ConfigProvider locale="zh-CN" messages={{ toast: { notifications: '工作区通知' } }}>
      <Toaster />
      <Button
        onClick={() =>
          toast.success('设置已保存', {
            description: '通知区域使用自定义名称，关闭按钮使用中文默认文本。',
            duration: 0,
          })
        }
      >
        显示通知
      </Button>
    </ConfigProvider>
  ),
  parameters: { controls: { disable: true } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '显示通知' }));
    const body = within(canvasElement.ownerDocument.body);
    const region = body.getByRole('region', { name: '工作区通知' });
    await userEvent.hover(region);
    await expect(within(region).getByRole('button', { name: '关闭' })).toBeVisible();
  },
};
