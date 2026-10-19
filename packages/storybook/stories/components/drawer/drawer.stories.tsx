import {
  Button,
  buttonVariants,
  Field,
  FieldLabel,
  Input,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  type DrawerContentProps,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';

interface DrawerPlaygroundArgs {
  size: DrawerContentProps['size'];
  showCloseButton: boolean;
  modal: boolean;
  title: string;
  description: string;
  body: string;
  onOpenChange: (open: boolean) => void;
}

const meta = {
  title: 'Drawer',
  component: DrawerContent,
  args: {
    size: 'md',
    showCloseButton: true,
    modal: true,
    title: 'Edit environment',
    description: 'Update the configuration for this environment.',
    body: 'Drawer body content goes here.',
    onOpenChange: fn(),
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['md', 'lg', 'full'],
      description: 'Width preset of the drawer popup: md (588px), lg (748px), or full (90vw).',
    },
    showCloseButton: { control: 'boolean', description: 'Renders a close button pinned to the top-right corner.' },
    modal: { control: 'boolean', description: 'Traps focus and blocks outside interaction while open.' },
    title: { control: 'text', description: 'Text rendered by DrawerTitle.' },
    description: { control: 'text', description: 'Text rendered by DrawerDescription.' },
    body: { control: 'text', description: 'Text rendered inside DrawerBody.' },
    onOpenChange: { control: false, description: 'Fired when the drawer opens or closes.' },
  },
  render: (args) => (
    <Drawer modal={args.modal} onOpenChange={args.onOpenChange}>
      <DrawerTrigger className={buttonVariants({ variant: 'outline' })}>Open drawer</DrawerTrigger>
      <DrawerContent size={args.size} showCloseButton={args.showCloseButton}>
        <DrawerHeader>
          <DrawerTitle>{args.title}</DrawerTitle>
          <DrawerDescription>{args.description}</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>{args.body}</DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
          <Button>Save</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
} satisfies Meta<DrawerPlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

// Mirrors the legacy A7Drawer edit-panel usage: a form filling the body, with the
// panel's own footer carrying the primary and secondary actions.
function EditEnvironmentDrawer() {
  return (
    <Drawer>
      <DrawerTrigger className={buttonVariants({ variant: 'outline' })}>Edit environment</DrawerTrigger>
      <DrawerContent size="md">
        <DrawerHeader>
          <DrawerTitle>Edit environment</DrawerTitle>
          <DrawerDescription>Update the configuration for this environment.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <div className="flex flex-col gap-4">
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input defaultValue="production" />
            </Field>
            <Field>
              <FieldLabel>Description</FieldLabel>
              <Input defaultValue="Primary production environment" />
            </Field>
          </div>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
          <DrawerClose render={<Button />}>Save</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-6 p-16">
      {(['md', 'lg', 'full'] as const).map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <span className="text-sm text-muted-foreground">{`size: ${size}`}</span>
          <Drawer>
            <DrawerTrigger className={buttonVariants({ variant: 'outline' })}>{`Open ${size}`}</DrawerTrigger>
            <DrawerContent size={size}>
              <DrawerHeader>
                <DrawerTitle>{`Drawer (${size})`}</DrawerTitle>
                <DrawerDescription>{`Sized with the ${size} preset.`}</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>{`This drawer uses the ${size} size preset.`}</DrawerBody>
              <DrawerFooter>
                <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </div>
      ))}
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">edit form</span>
        <EditEnvironmentDrawer />
      </div>
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">long content scrolls</span>
        <Drawer>
          <DrawerTrigger className={buttonVariants({ variant: 'outline' })}>Open long content</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Audit log</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>
              {Array.from({ length: 30 }, (_, index) => (
                <p key={index} className="mb-3">
                  {`Entry ${index + 1}. The header and footer stay fixed while this body scrolls on its own.`}
                </p>
              ))}
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-4 p-16">
      <Drawer modal={args.modal} onOpenChange={args.onOpenChange}>
        <DrawerTrigger className={buttonVariants({ variant: 'outline' })}>Open drawer</DrawerTrigger>
        <DrawerContent size={args.size} showCloseButton={args.showCloseButton}>
          <DrawerHeader>
            <DrawerTitle>{args.title}</DrawerTitle>
            <DrawerDescription>{args.description}</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>{args.body}</DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
            <Button>Save</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  ),
  play: async ({ args, canvas, canvasElement, userEvent, step }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Open drawer' });

    await step('Clicking the trigger opens the drawer', async () => {
      expect(body.queryByRole('dialog')).not.toBeInTheDocument();
      await userEvent.click(trigger);
      const dialog = await body.findByRole('dialog', { name: args.title });
      await waitFor(() => expect(dialog).toBeVisible());
      await expect(args.onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    });

    await step('Escape closes the drawer and returns focus to the trigger', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body.queryByRole('dialog', { name: args.title })).not.toBeInTheDocument());
      await waitFor(() => expect(trigger).toHaveFocus());
      await expect(args.onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    });

    await step('Clicking the close button closes the drawer', async () => {
      await userEvent.click(trigger);
      const dialog = await body.findByRole('dialog', { name: args.title });
      await waitFor(() => expect(dialog).toBeVisible());
      const closeButton = within(dialog).getByRole('button', { name: 'Close' });
      await userEvent.click(closeButton);
      await waitFor(() => expect(body.queryByRole('dialog', { name: args.title })).not.toBeInTheDocument());
      await expect(args.onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    });
  },
};
