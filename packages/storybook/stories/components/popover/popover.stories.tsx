import {
  buttonVariants,
  Field,
  FieldLabel,
  Input,
  Popover,
  PopoverArrow,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverContentProps,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';

interface PopoverPlaygroundArgs {
  side: PopoverContentProps['side'];
  align: PopoverContentProps['align'];
  modal: boolean;
  title: string;
  description: string;
  onOpenChange: (open: boolean) => void;
}

const meta = {
  title: 'Popover',
  component: PopoverContent,
  args: {
    side: 'bottom',
    align: 'start',
    modal: false,
    title: 'Workspace settings',
    description: 'Changes apply to every member of this workspace.',
    onOpenChange: fn(),
  },
  argTypes: {
    side: {
      control: 'inline-radio',
      options: ['top', 'right', 'bottom', 'left'],
      description: 'Side of the trigger the popover is positioned against.',
    },
    align: {
      control: 'inline-radio',
      options: ['start', 'center', 'end'],
      description: 'Alignment of the popover along that side.',
    },
    modal: { control: 'boolean', description: 'Traps focus and blocks outside interaction while open.' },
    title: { control: 'text', description: 'Text rendered by PopoverTitle.' },
    description: { control: 'text', description: 'Text rendered by PopoverDescription.' },
    onOpenChange: { control: false, description: 'Fired when the popover opens or closes.' },
  },
  render: (args) => (
    <Popover modal={args.modal} onOpenChange={args.onOpenChange}>
      <PopoverTrigger className={buttonVariants({ variant: 'outline' })}>Open settings</PopoverTrigger>
      <PopoverContent side={args.side} align={args.align}>
        <PopoverTitle>{args.title}</PopoverTitle>
        <PopoverDescription>{args.description}</PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
} satisfies Meta<PopoverPlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-16 p-16">
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">title and description</span>
        <Popover open>
          <PopoverTrigger className={buttonVariants({ variant: 'outline' })}>Open settings</PopoverTrigger>
          <PopoverContent initialFocus={false}>
            <PopoverTitle>Workspace settings</PopoverTitle>
            <PopoverDescription>Changes apply to every member of this workspace.</PopoverDescription>
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">form content</span>
        <Popover open>
          <PopoverTrigger className={buttonVariants({ variant: 'outline' })}>Rename</PopoverTrigger>
          <PopoverContent initialFocus={false}>
            <PopoverTitle>Rename item</PopoverTitle>
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input defaultValue="Production" />
            </Field>
          </PopoverContent>
        </Popover>
      </div>
      {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
        <div key={side} className="flex flex-col items-center gap-2">
          <span className="text-sm text-muted-foreground">{side}</span>
          <Popover open>
            <PopoverTrigger className={buttonVariants({ variant: 'outline' })}>{`Anchor (${side})`}</PopoverTrigger>
            <PopoverContent side={side} initialFocus={false}>
              <PopoverTitle>{`Anchor (${side})`}</PopoverTitle>
              <PopoverDescription>{`Popover on the ${side}`}</PopoverDescription>
            </PopoverContent>
          </Popover>
        </div>
      ))}
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  play: async ({ args, canvas, canvasElement, userEvent, step }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Open settings' });

    await step('Clicking the trigger opens the popover', async () => {
      expect(body.queryByText('Workspace settings')).not.toBeInTheDocument();
      await userEvent.click(trigger);
      await expect(body.findByText('Workspace settings')).resolves.toBeVisible();
      await expect(args.onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    });

    await step('Escape closes the popover and returns focus to the trigger', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body.queryByText('Workspace settings')).not.toBeInTheDocument());
      await waitFor(() => expect(trigger).toHaveFocus());
      await expect(args.onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    });
  },
};

export const WithArrow: Story = {
  render: () => (
    <Popover open>
      <PopoverTrigger className={buttonVariants({ variant: 'outline' })}>Anchor</PopoverTrigger>
      <PopoverContent align="center" sideOffset={12} initialFocus={false}>
        <PopoverArrow />
        <PopoverTitle>Workspace settings</PopoverTitle>
        <PopoverDescription>
          The arrow follows the trigger when the popup shifts near a viewport edge.
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
  parameters: { controls: { disable: true } },
};
