import { Dialog, DialogContent, DialogTitle } from '../dialog/dialog';
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from './menu';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

function SubmenuDialogAction() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <MenuItem onClick={() => setOpen(true)}>Delete item</MenuItem>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Confirm deletion</DialogTitle>
        </DialogContent>
      </Dialog>
    </>
  );
}

describe('Menu', () => {
  it('opens the menu on trigger click', async () => {
    const screen = await render(
      <Menu>
        <MenuTrigger>Open menu</MenuTrigger>
        <MenuContent
          positionerProps={{ sideOffset: undefined, className: (state) => (state.open ? 'open-layer' : undefined) }}
        >
          <MenuItem>Rename</MenuItem>
        </MenuContent>
      </Menu>
    );
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const menu = page.getByRole('menu');
    await expect.element(menu).toBeVisible();
    expect(menu.element().parentElement).toHaveClass('z-50', 'open-layer');
    await expect
      .poll(() =>
        Math.round(
          menu.element().getBoundingClientRect().top -
            screen.getByRole('button', { name: 'Open menu' }).element().getBoundingClientRect().bottom
        )
      )
      .toBe(4);
  });

  it('positions a menu with an alignment offset and fixed positioning', async () => {
    const screen = await render(
      <div style={{ padding: 100 }}>
        <Menu>
          <MenuTrigger>Open positioned menu</MenuTrigger>
          <MenuContent
            align="start"
            sideOffset={0}
            positionerProps={{
              alignOffset: 80,
              positionMethod: 'fixed',
              align: undefined,
              className: 'custom-layer',
              style: { zIndex: 1500 },
            }}
          >
            <MenuItem>Rename</MenuItem>
          </MenuContent>
        </Menu>
      </div>
    );
    const trigger = screen.getByRole('button', { name: 'Open positioned menu' });
    await userEvent.click(trigger);
    const menu = page.getByRole('menu');
    await expect.element(menu).toBeVisible();
    await expect
      .poll(() =>
        Math.round(menu.element().getBoundingClientRect().left - trigger.element().getBoundingClientRect().left)
      )
      .toBe(80);
    expect(menu.element().parentElement).toHaveClass('z-50', 'custom-layer');
    expect(getComputedStyle(menu.element().parentElement!).position).toBe('fixed');
    expect(getComputedStyle(menu.element().parentElement!).zIndex).toBe('1500');
  });

  it('preserves child state when keepMounted is enabled', async () => {
    const screen = await render(
      <Menu>
        <MenuTrigger>Open persistent menu</MenuTrigger>
        <MenuContent keepMounted data-testid="persistent-menu">
          <input aria-label="Draft" />
          <MenuItem>Close menu</MenuItem>
        </MenuContent>
      </Menu>
    );
    const trigger = screen.getByRole('button', { name: 'Open persistent menu' });
    await userEvent.click(trigger);
    await page.getByRole('textbox', { name: 'Draft' }).fill('unsaved draft');
    await userEvent.click(page.getByRole('menuitem', { name: 'Close menu' }));
    await expect.element(page.getByTestId('persistent-menu')).toBeInTheDocument();
    await expect.element(page.getByTestId('persistent-menu')).not.toBeVisible();
    await userEvent.click(trigger);
    await expect.element(page.getByRole('textbox', { name: 'Draft' })).toHaveValue('unsaved draft');
  });

  it('keeps a submenu-owned dialog when the submenu and its ancestor stay mounted', async () => {
    const screen = await render(
      <Menu>
        <MenuTrigger>Open persistent menu</MenuTrigger>
        <MenuContent keepMounted data-testid="persistent-parent">
          <MenuSub>
            <MenuSubTrigger>More actions</MenuSubTrigger>
            <MenuSubContent keepMounted data-testid="persistent-submenu">
              <SubmenuDialogAction />
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open persistent menu' }));
    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    await userEvent.click(page.getByRole('menuitem', { name: 'Delete item' }));
    await expect.element(page.getByTestId('persistent-parent')).not.toBeVisible();
    await expect.element(page.getByTestId('persistent-submenu')).not.toBeVisible();
    await expect.element(page.getByRole('dialog', { name: 'Confirm deletion' })).toBeVisible();
  });

  it('highlights the next item with ArrowDown and activates it with Enter', async () => {
    const onClick = vi.fn();
    const screen = await render(
      <Menu>
        <MenuTrigger>Open menu</MenuTrigger>
        <MenuContent>
          <MenuItem>Rename</MenuItem>
          <MenuItem onClick={onClick}>Delete</MenuItem>
        </MenuContent>
      </Menu>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    await expect.element(page.getByRole('menu')).toBeVisible();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(page.getByRole('menuitem', { name: 'Rename' })).toHaveAttribute('data-highlighted');
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-highlighted');
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    const screen = await render(
      <Menu>
        <MenuTrigger>Open menu</MenuTrigger>
        <MenuContent>
          <MenuItem>Rename</MenuItem>
        </MenuContent>
      </Menu>
    );
    const trigger = screen.getByRole('button', { name: 'Open menu' });
    await userEvent.click(trigger);
    await expect.element(page.getByRole('menu')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });

  it('renders a destructive item with destructive text styling', async () => {
    const screen = await render(
      <Menu open>
        <MenuTrigger>Open menu</MenuTrigger>
        <MenuContent>
          <MenuItem variant="destructive">Delete</MenuItem>
        </MenuContent>
      </Menu>
    );
    void screen;
    await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toHaveClass(/text-destructive-text/);
  });

  it('toggles a checkbox item and reports the change', async () => {
    const onCheckedChange = vi.fn();
    const screen = await render(
      <Menu>
        <MenuTrigger>Open menu</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem onCheckedChange={onCheckedChange}>Show hidden files</MenuCheckboxItem>
        </MenuContent>
      </Menu>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const item = page.getByRole('menuitemcheckbox', { name: 'Show hidden files' });
    await expect.element(item).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(item);
    await expect.element(item).toHaveAttribute('aria-checked', 'true');
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it('renders a visible indicator dot for the checked radio item', async () => {
    const screen = await render(
      <Menu open>
        <MenuTrigger>Open menu</MenuTrigger>
        <MenuContent>
          <MenuRadioGroup value="b">
            <MenuRadioItem value="a">Option A</MenuRadioItem>
            <MenuRadioItem value="b">Option B</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
    );
    void screen;
    const item = page.getByRole('menuitemradio', { name: 'Option B' });
    await expect.element(item).toHaveAttribute('aria-checked', 'true');
    const indicator = item.element().querySelector('[data-checked]');
    const box = indicator?.getBoundingClientRect();
    expect(box?.width).toBeGreaterThan(0);
    expect(box?.height).toBeGreaterThan(0);
  });

  it('opens a submenu with ArrowRight', async () => {
    const screen = await render(
      <Menu>
        <MenuTrigger>Open menu</MenuTrigger>
        <MenuContent>
          <MenuSub>
            <MenuSubTrigger>More actions</MenuSubTrigger>
            <MenuSubContent positionerProps={{ positionMethod: 'fixed', style: { zIndex: 1501 } }}>
              <MenuItem>Archive</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    await expect.element(page.getByRole('menuitem', { name: 'More actions' })).toBeVisible();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{ArrowRight}');
    const item = page.getByRole('menuitem', { name: 'Archive' });
    await expect.element(item).toBeVisible();
    const positioner = item.element().closest('[data-slot=menu-sub-content]')!.parentElement!;
    expect(getComputedStyle(positioner).position).toBe('fixed');
    expect(getComputedStyle(positioner).zIndex).toBe('1501');
  });
});
