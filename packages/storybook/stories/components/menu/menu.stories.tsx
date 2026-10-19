import type { Meta, StoryObj } from '@storybook/react-vite';
import { MoreHorizontalIcon } from 'lucide-react';
import { expect, fn, waitFor, within } from 'storybook/test';
import { buttonVariants, Menu, MenuCheckboxItem, MenuContent, MenuGroup, MenuGroupLabel, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger, type MenuContentProps } from '@api7/ui-components';

interface MenuPlaygroundArgs {
  side: MenuContentProps['side'];
  align: MenuContentProps['align'];
  modal: boolean;
  includeDestructive: boolean;
  onClick: (event: unknown) => void;
}

const meta = {
  title: 'Menu',
  component: MenuContent,
  args: {
    side: 'bottom',
    align: 'end',
    modal: true,
    includeDestructive: true,
    onClick: fn(),
  },
  argTypes: {
    side: {
      control: 'inline-radio',
      options: ['top', 'right', 'bottom', 'left'],
      description: 'Side of the trigger the menu is positioned against.',
    },
    align: {
      control: 'inline-radio',
      options: ['start', 'center', 'end'],
      description: 'Alignment of the menu along that side.',
    },
    modal: { control: 'boolean', description: 'Traps focus and blocks outside interaction while open.' },
    includeDestructive: { control: 'boolean', description: 'Adds a destructive item at the bottom of the menu.' },
    onClick: { control: false, description: 'Fired when a menu item is activated.' },
  },
  render: (args) => (
    <Menu modal={args.modal}>
      <MenuTrigger className={buttonVariants({ variant: 'outline' })}>Open menu</MenuTrigger>
      <MenuContent side={args.side} align={args.align}>
        <MenuItem onClick={args.onClick}>Rename</MenuItem>
        <MenuItem onClick={args.onClick}>Duplicate</MenuItem>
        {args.includeDestructive && (
          <>
            <MenuSeparator />
            <MenuItem variant="destructive" onClick={args.onClick}>
              Delete
            </MenuItem>
          </>
        )}
      </MenuContent>
    </Menu>
  ),
} satisfies Meta<MenuPlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  // The open examples are non-modal so they do not lock the docs page. Base UI's non-modal
  // focus guards are aria-hidden but focusable by design (they redirect focus immediately),
  // so they are left out of the accessibility scan.
  parameters: {
    controls: { disable: true },
    a11y: { context: { exclude: ['[data-base-ui-focus-guard]'] } },
  },
  render: () => (
    <div className="flex flex-wrap gap-16 p-16">
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">icon trigger</span>
        <Menu open modal={false}>
          <MenuTrigger
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
            aria-label="More"
          >
            <MoreHorizontalIcon />
          </MenuTrigger>
          <MenuContent>
            <MenuItem>Rename</MenuItem>
            <MenuItem>Duplicate</MenuItem>
          </MenuContent>
        </Menu>
      </div>
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">button trigger</span>
        <Menu open modal={false}>
          <MenuTrigger className={buttonVariants({ variant: 'outline' })}>Actions</MenuTrigger>
          <MenuContent>
            <MenuItem>Rename</MenuItem>
            <MenuItem>Duplicate</MenuItem>
          </MenuContent>
        </Menu>
      </div>
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">groups and separator</span>
        <Menu open modal={false}>
          <MenuTrigger className={buttonVariants({ variant: 'outline' })}>Actions</MenuTrigger>
          <MenuContent>
            <MenuGroup>
              <MenuGroupLabel>Edit</MenuGroupLabel>
              <MenuItem>Rename</MenuItem>
              <MenuItem>Duplicate</MenuItem>
            </MenuGroup>
            <MenuSeparator />
            <MenuGroup>
              <MenuGroupLabel>Danger zone</MenuGroupLabel>
              <MenuItem variant="destructive">Delete</MenuItem>
            </MenuGroup>
          </MenuContent>
        </Menu>
      </div>
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">checkbox and radio items</span>
        <Menu open modal={false}>
          <MenuTrigger className={buttonVariants({ variant: 'outline' })}>View</MenuTrigger>
          <MenuContent>
            <MenuCheckboxItem defaultChecked>Show hidden files</MenuCheckboxItem>
            <MenuSeparator />
            <MenuRadioGroup defaultValue="list">
              <MenuRadioItem value="list">List view</MenuRadioItem>
              <MenuRadioItem value="grid">Grid view</MenuRadioItem>
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
      </div>
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">submenu</span>
        <Menu open modal={false}>
          <MenuTrigger className={buttonVariants({ variant: 'outline' })}>Actions</MenuTrigger>
          <MenuContent>
            <MenuItem>Rename</MenuItem>
            <MenuSub>
              <MenuSubTrigger>More actions</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem>Archive</MenuItem>
                <MenuItem>Export</MenuItem>
              </MenuSubContent>
            </MenuSub>
          </MenuContent>
        </Menu>
      </div>
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">disabled item</span>
        <Menu open modal={false}>
          <MenuTrigger className={buttonVariants({ variant: 'outline' })}>Actions</MenuTrigger>
          <MenuContent>
            <MenuItem>Rename</MenuItem>
            <MenuItem disabled>Duplicate (disabled)</MenuItem>
          </MenuContent>
        </Menu>
      </div>
    </div>
  ),
};

export const Interactions: Story = {
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Open menu' });

    await step('Keyboard navigation highlights and selects an item', async () => {
      await userEvent.click(trigger);
      await expect(body.findByRole('menu')).resolves.toBeVisible();
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(body.queryByRole('menu')).not.toBeInTheDocument());
    });

    await step('Escape closes the menu and returns focus to the trigger', async () => {
      await userEvent.click(trigger);
      await expect(body.findByRole('menu')).resolves.toBeVisible();
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body.queryByRole('menu')).not.toBeInTheDocument());
      await waitFor(() => expect(trigger).toHaveFocus());
    });

    await step('Toggling a checkbox item keeps the menu open', async () => {
      await userEvent.click(trigger);
      await expect(body.findByRole('menu')).resolves.toBeVisible();
      const checkboxItem = body.getByRole('menuitemcheckbox', { name: 'Show hidden files' });
      await expect(checkboxItem).toHaveAttribute('aria-checked', 'false');
      await userEvent.click(checkboxItem);
      await waitFor(() => expect(checkboxItem).toHaveAttribute('aria-checked', 'true'));
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body.queryByRole('menu')).not.toBeInTheDocument());
    });
  },
  render: () => (
    <Menu>
      <MenuTrigger className={buttonVariants({ variant: 'outline' })}>Open menu</MenuTrigger>
      <MenuContent>
        <MenuItem>Rename</MenuItem>
        <MenuCheckboxItem>Show hidden files</MenuCheckboxItem>
      </MenuContent>
    </Menu>
  ),
};
