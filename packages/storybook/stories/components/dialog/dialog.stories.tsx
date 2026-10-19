import {
  Button,
  buttonVariants,
  Field,
  FieldLabel,
  Input,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  type DialogContentProps,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';

interface DialogPlaygroundArgs {
  size: DialogContentProps['size'];
  showCloseButton: boolean;
  modal: boolean;
  title: string;
  description: string;
  body: string;
  onOpenChange: (open: boolean) => void;
}

const meta = {
  title: 'Dialog',
  component: DialogContent,
  args: {
    size: 'md',
    showCloseButton: true,
    modal: true,
    title: 'Workspace settings',
    description: 'Changes apply to every member of this workspace.',
    body: 'Dialog body content goes here.',
    onOpenChange: fn(),
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'Max width of the dialog popup.',
    },
    showCloseButton: {
      control: 'boolean',
      description: 'Renders a close button in the top-right corner of the popup.',
    },
    modal: { control: 'boolean', description: 'Traps focus and blocks outside interaction while open.' },
    title: { control: 'text', description: 'Text rendered by DialogTitle.' },
    description: { control: 'text', description: 'Text rendered by DialogDescription.' },
    body: { control: 'text', description: 'Text rendered inside DialogBody.' },
    onOpenChange: { control: false, description: 'Fired when the dialog opens or closes.' },
  },
  render: (args) => (
    <Dialog modal={args.modal} onOpenChange={args.onOpenChange}>
      <DialogTrigger className={buttonVariants({ variant: 'outline' })}>Open dialog</DialogTrigger>
      <DialogContent size={args.size} showCloseButton={args.showCloseButton}>
        <DialogHeader>
          <DialogTitle>{args.title}</DialogTitle>
          <DialogDescription>{args.description}</DialogDescription>
        </DialogHeader>
        <DialogBody>{args.body}</DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
} satisfies Meta<DialogPlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

// Mirrors the legacy A7ValidateModal confirm-by-typing pattern: the destructive action
// stays disabled until the typed value matches the resource name exactly.
function ConfirmByTypingExample() {
  const [value, setValue] = useState('');
  const matches = value.trim() === 'production';
  return (
    <Dialog>
      <DialogTrigger className={buttonVariants({ variant: 'destructive' })}>Delete environment</DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Delete environment</DialogTitle>
          <DialogDescription>This action is permanent and cannot be undone.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Field>
            <FieldLabel>Type production to confirm</FieldLabel>
            <Input value={value} onValueChange={setValue} placeholder="production" />
          </Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <DialogClose render={<Button variant="destructive" disabled={!matches} />}>Delete</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-6 p-16">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <span className="text-sm text-muted-foreground">{`size: ${size}`}</span>
          <Dialog>
            <DialogTrigger className={buttonVariants({ variant: 'outline' })}>{`Open ${size}`}</DialogTrigger>
            <DialogContent size={size}>
              <DialogHeader>
                <DialogTitle>{`Dialog (${size})`}</DialogTitle>
                <DialogDescription>{`Sized with the ${size} preset.`}</DialogDescription>
              </DialogHeader>
              <DialogBody>{`This dialog uses the ${size} size preset.`}</DialogBody>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
                <Button>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      ))}
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">long content scrolls</span>
        <Dialog>
          <DialogTrigger className={buttonVariants({ variant: 'outline' })}>Open long content</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Terms of service</DialogTitle>
            </DialogHeader>
            <DialogBody>
              {Array.from({ length: 20 }, (_, index) => (
                <p key={index} className="mb-3">
                  {`Paragraph ${index + 1}. The header and footer stay fixed while this body scrolls on its own.`}
                </p>
              ))}
            </DialogBody>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Close</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">delete confirmation</span>
        <Dialog>
          <DialogTrigger className={buttonVariants({ variant: 'destructive' })}>Delete workspace</DialogTrigger>
          <DialogContent size="sm">
            <DialogHeader>
              <DialogTitle>Delete workspace</DialogTitle>
              <DialogDescription>This action is permanent and cannot be undone.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <DialogClose render={<Button variant="destructive" />}>Delete</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">confirm by typing</span>
        <ConfirmByTypingExample />
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-4 p-16">
      <Dialog modal={args.modal} onOpenChange={args.onOpenChange}>
        <DialogTrigger className={buttonVariants({ variant: 'outline' })}>Open dialog</DialogTrigger>
        <DialogContent size={args.size} showCloseButton={args.showCloseButton}>
          <DialogHeader>
            <DialogTitle>{args.title}</DialogTitle>
            <DialogDescription>{args.description}</DialogDescription>
          </DialogHeader>
          <DialogBody>{args.body}</DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmByTypingExample />
    </div>
  ),
  play: async ({ args, canvas, canvasElement, userEvent, step }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Open dialog' });

    await step('Clicking the trigger opens the dialog', async () => {
      expect(body.queryByRole('dialog')).not.toBeInTheDocument();
      await userEvent.click(trigger);
      const dialog = await body.findByRole('dialog', { name: args.title });
      await waitFor(() => expect(dialog).toBeVisible());
      await expect(args.onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    });

    await step('Tab keeps focus inside the dialog', async () => {
      const dialog = body.getByRole('dialog', { name: args.title });
      for (let i = 0; i < 6; i += 1) {
        await userEvent.tab();
        await waitFor(() => expect(dialog.contains(canvasElement.ownerDocument.activeElement)).toBe(true));
      }
    });

    await step('Escape closes the dialog and returns focus to the trigger', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body.queryByRole('dialog', { name: args.title })).not.toBeInTheDocument());
      await waitFor(() => expect(trigger).toHaveFocus());
      await expect(args.onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    });

    await step('Typing the matching name enables the confirm button', async () => {
      const confirmTrigger = canvas.getByRole('button', { name: 'Delete environment' });
      await userEvent.click(confirmTrigger);
      const confirmDialog = await body.findByRole('dialog', { name: 'Delete environment' });
      const confirmButton = within(confirmDialog).getByRole('button', { name: 'Delete' });
      expect(confirmButton).toBeDisabled();
      const input = within(confirmDialog).getByRole('textbox');
      await userEvent.type(input, 'production');
      await waitFor(() => expect(confirmButton).toBeEnabled());
      await userEvent.click(confirmButton);
      await waitFor(() => expect(body.queryByRole('dialog', { name: 'Delete environment' })).not.toBeInTheDocument());
    });
  },
};
