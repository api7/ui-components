import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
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

describe('Menu', () => {
  it('opens the menu on trigger click', async () => {
    const screen = await render(
      <Menu>
        <MenuTrigger>Open menu</MenuTrigger>
        <MenuContent>
          <MenuItem>Rename</MenuItem>
        </MenuContent>
      </Menu>,
    );
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    await expect.element(page.getByRole('menu')).toBeVisible();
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
      </Menu>,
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
      </Menu>,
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
      </Menu>,
    );
    void screen;
    await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toHaveClass(/asu:text-destructive/);
  });

  it('toggles a checkbox item and reports the change', async () => {
    const onCheckedChange = vi.fn();
    const screen = await render(
      <Menu>
        <MenuTrigger>Open menu</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem onCheckedChange={onCheckedChange}>Show hidden files</MenuCheckboxItem>
        </MenuContent>
      </Menu>,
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
      </Menu>,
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
            <MenuSubContent>
              <MenuItem>Archive</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    await expect.element(page.getByRole('menuitem', { name: 'More actions' })).toBeVisible();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{ArrowRight}');
    await expect.element(page.getByRole('menuitem', { name: 'Archive' })).toBeVisible();
  });
});
