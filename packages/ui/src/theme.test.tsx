import { Button } from '@/components/button/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/dialog/dialog';
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/drawer/drawer';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/menu/menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/popover/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/select/select';
import { Toaster, toast } from '@/components/toast/toast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/tooltip/tooltip';
import { type SemanticToken, resolveRef, themes } from '@/tokens/semantic';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

type Theme = 'light' | 'dark';

// Computed colors come back as `rgb(r, g, b)`, so the expected token values are converted the same way.
function expected(theme: Theme, token: SemanticToken): string {
  const hex = resolveRef(themes[theme][token]);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}

const html = document.documentElement;

function setRootTheme(value: string | null) {
  if (value === null) html.removeAttribute('data-theme');
  else html.setAttribute('data-theme', value);
}

function background(selector: string): string | null {
  const element = document.querySelector(selector);
  return element ? getComputedStyle(element).backgroundColor : null;
}

function buttonBackground(): string {
  return getComputedStyle(page.getByRole('button', { name: 'Probe' }).element()).backgroundColor;
}

afterEach(() => {
  setRootTheme(null);
  toast.dismiss();
});

describe('theme selection', () => {
  it('defaults to light without the attribute', async () => {
    await render(<Button>Probe</Button>);
    expect(buttonBackground()).toBe(expected('light', 'primary'));
    expect(getComputedStyle(html).colorScheme).toBe('light');
  });

  it('treats an unknown value as light', async () => {
    setRootTheme('blue');
    await render(<Button>Probe</Button>);
    expect(buttonBackground()).toBe(expected('light', 'primary'));
    expect(getComputedStyle(html).colorScheme).toBe('light');
  });

  it('follows data-theme=dark on html', async () => {
    setRootTheme('dark');
    await render(<Button>Probe</Button>);
    expect(buttonBackground()).toBe(expected('dark', 'primary'));
    expect(getComputedStyle(html).colorScheme).toBe('dark');
  });

  it('reverts when the attribute is removed at runtime', async () => {
    setRootTheme('dark');
    await render(<Button>Probe</Button>);
    expect(buttonBackground()).toBe(expected('dark', 'primary'));
    // Buttons animate color changes, so the computed value is polled until the transition ends.
    setRootTheme(null);
    await expect.poll(buttonBackground).toBe(expected('light', 'primary'));
    setRootTheme('dark');
    await expect.poll(buttonBackground).toBe(expected('dark', 'primary'));
    setRootTheme('light');
    await expect.poll(buttonBackground).toBe(expected('light', 'primary'));
  });
});

describe('nested themes', () => {
  async function renderIn(root: string | null, wrap: (children: ReactNode) => ReactNode) {
    setRootTheme(root);
    await render(wrap(<Button>Probe</Button>));
  }

  it('lets a light region sit inside a dark page', async () => {
    await renderIn('dark', (children) => <div data-theme="light">{children}</div>);
    expect(buttonBackground()).toBe(expected('light', 'primary'));
  });

  it('lets a dark region sit inside a light page', async () => {
    await renderIn(null, (children) => <div data-theme="dark">{children}</div>);
    expect(buttonBackground()).toBe(expected('dark', 'primary'));
  });

  it('lets the nearest region win through three levels', async () => {
    await renderIn('light', (children) => (
      <div data-theme="dark">
        <div data-theme="light">{children}</div>
      </div>
    ));
    expect(buttonBackground()).toBe(expected('light', 'primary'));
  });

  it('applies color-scheme of the nearest region', async () => {
    setRootTheme('dark');
    await render(
      <div data-theme="light" data-testid="island">
        <Button>Probe</Button>
      </div>
    );
    expect(getComputedStyle(page.getByTestId('island').element()).colorScheme).toBe('light');
  });
});

describe('popups render in the theme of the document', () => {
  async function open(trigger: string) {
    await userEvent.click(page.getByRole('button', { name: trigger }));
  }

  it('themes a Popover', async () => {
    setRootTheme('dark');
    await render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Body</PopoverContent>
      </Popover>
    );
    await open('Open');
    await expect.poll(() => background('[data-slot=popover-content]')).toBe(expected('dark', 'popover'));
  });

  it('themes a Menu', async () => {
    setRootTheme('dark');
    await render(
      <Menu>
        <MenuTrigger>Open</MenuTrigger>
        <MenuContent>
          <MenuItem>Rename</MenuItem>
        </MenuContent>
      </Menu>
    );
    await open('Open');
    await expect.poll(() => background('[data-slot=menu-content]')).toBe(expected('dark', 'popover'));
  });

  it('themes a Select', async () => {
    setRootTheme('dark');
    await render(
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>
    );
    await userEvent.click(page.getByRole('combobox'));
    await expect.poll(() => background('[data-slot=select-content]')).toBe(expected('dark', 'muted'));
  });

  it('themes a Tooltip', async () => {
    setRootTheme('dark');
    await render(
      <Tooltip>
        <TooltipTrigger>Hover me</TooltipTrigger>
        <TooltipContent>Tip</TooltipContent>
      </Tooltip>
    );
    await userEvent.hover(page.getByRole('button', { name: 'Hover me' }));
    await expect.poll(() => background('[data-slot=tooltip-content]')).toBe(expected('dark', 'tooltip'));
  });

  it('themes a Dialog', async () => {
    setRootTheme('dark');
    await render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>Body</DialogContent>
      </Dialog>
    );
    await open('Open');
    await expect.poll(() => background('[data-slot=dialog-content]')).toBe(expected('dark', 'background'));
  });

  it('themes a Drawer', async () => {
    setRootTheme('dark');
    await render(
      <Drawer>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent>Body</DrawerContent>
      </Drawer>
    );
    await open('Open');
    await expect.poll(() => background('[data-slot=drawer-content]')).toBe(expected('dark', 'background'));
  });

  it('themes a Toast', async () => {
    setRootTheme('dark');
    await render(<Toaster />);
    toast.info('Saved');
    await expect.poll(() => background('[data-slot=toast]')).toBe(expected('dark', 'info-subtle'));
  });
});

describe('state and layering cues in dark', () => {
  it('shows the highlighted Menu item against the popup', async () => {
    setRootTheme('dark');
    await render(
      <Menu>
        <MenuTrigger>Open</MenuTrigger>
        <MenuContent>
          <MenuItem>Rename</MenuItem>
          <MenuItem>Delete</MenuItem>
        </MenuContent>
      </Menu>
    );
    await userEvent.click(page.getByRole('button', { name: 'Open' }));
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(() => background('[data-slot=menu-content] [data-highlighted]')).not.toBeNull();
    expect(background('[data-slot=menu-content] [data-highlighted]')).not.toBe(background('[data-slot=menu-content]'));
  });

  function ring(selector: string): string {
    const element = document.querySelector(selector);
    return element ? getComputedStyle(element).boxShadow : '';
  }
  const RING = '0px 0px 0px 1px';

  it.each([
    ['dialog', '[data-slot=dialog-content]'],
    ['drawer', '[data-slot=drawer-content]'],
  ])('rings the %s in dark and not in light', async (name, selector) => {
    const tree =
      name === 'dialog' ? (
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>Body</DialogContent>
        </Dialog>
      ) : (
        <Drawer>
          <DrawerTrigger>Open</DrawerTrigger>
          <DrawerContent>Body</DrawerContent>
        </Drawer>
      );
    setRootTheme('dark');
    await render(tree);
    await userEvent.click(page.getByRole('button', { name: 'Open' }));
    await expect.poll(() => ring(selector)).toContain(RING);
    await userEvent.keyboard('{Escape}');
    setRootTheme(null);
    await userEvent.click(page.getByRole('button', { name: 'Open' }));
    await expect.poll(() => document.querySelector(selector) !== null).toBe(true);
    expect(ring(selector)).not.toContain(RING);
  });

  it('rings a Toast in dark and not in light', async () => {
    setRootTheme('dark');
    await render(<Toaster />);
    toast.error('Failed');
    await expect.poll(() => ring('[data-slot=toast]')).toContain(RING);
    toast.dismiss();
    setRootTheme(null);
    toast.error('Failed again');
    await expect.poll(() => document.querySelectorAll('[data-slot=toast]').length).toBeGreaterThan(0);
    expect(ring('[data-slot=toast]')).not.toContain(RING);
  });

  it('rings a Select list in dark and not in light', async () => {
    const tree = (
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>
    );
    setRootTheme('dark');
    await render(tree);
    await userEvent.click(page.getByRole('combobox'));
    await expect.poll(() => ring('[data-slot=select-content]')).toContain(RING);
    await userEvent.keyboard('{Escape}');
    setRootTheme(null);
    await userEvent.click(page.getByRole('combobox'));
    await expect.poll(() => document.querySelector('[data-slot=select-content]') !== null).toBe(true);
    expect(ring('[data-slot=select-content]')).not.toContain(RING);
  });
});

describe('a popup can carry its own theme', () => {
  it('lets a Dialog override a dark document', async () => {
    setRootTheme('dark');
    await render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent data-theme="light">Body</DialogContent>
      </Dialog>
    );
    await userEvent.click(page.getByRole('button', { name: 'Open' }));
    await expect.poll(() => background('[data-slot=dialog-content]')).toBe(expected('light', 'background'));
  });

  it('lets a Drawer override a dark document', async () => {
    setRootTheme('dark');
    await render(
      <Drawer>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent data-theme="light">Body</DrawerContent>
      </Drawer>
    );
    await userEvent.click(page.getByRole('button', { name: 'Open' }));
    await expect.poll(() => background('[data-slot=drawer-content]')).toBe(expected('light', 'background'));
  });

  it('lets a Popover override a dark document', async () => {
    setRootTheme('dark');
    await render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-theme="light">Body</PopoverContent>
      </Popover>
    );
    await userEvent.click(page.getByRole('button', { name: 'Open' }));
    await expect.poll(() => background('[data-slot=popover-content]')).toBe(expected('light', 'popover'));
  });

  it('lets a Menu override a dark document', async () => {
    setRootTheme('dark');
    await render(
      <Menu>
        <MenuTrigger>Open</MenuTrigger>
        <MenuContent data-theme="light">
          <MenuItem>Rename</MenuItem>
        </MenuContent>
      </Menu>
    );
    await userEvent.click(page.getByRole('button', { name: 'Open' }));
    await expect.poll(() => background('[data-slot=menu-content]')).toBe(expected('light', 'popover'));
  });

  it('lets a Select override a dark document', async () => {
    setRootTheme('dark');
    await render(
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent data-theme="light">
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>
    );
    await userEvent.click(page.getByRole('combobox'));
    await expect.poll(() => background('[data-slot=select-content]')).toBe(expected('light', 'muted'));
  });

  it('lets a Tooltip override a dark document', async () => {
    setRootTheme('dark');
    await render(
      <Tooltip>
        <TooltipTrigger>Hover me</TooltipTrigger>
        <TooltipContent data-theme="light">Tip</TooltipContent>
      </Tooltip>
    );
    await userEvent.hover(page.getByRole('button', { name: 'Hover me' }));
    await expect.poll(() => background('[data-slot=tooltip-content]')).toBe(expected('light', 'tooltip'));
  });

  it('lets a wrapper inside a Dialog switch the theme of its content', async () => {
    setRootTheme('dark');
    await render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <div data-theme="light" data-testid="footer">
            <Button>Probe</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
    await userEvent.click(page.getByRole('button', { name: 'Open' }));
    await expect.poll(() => (page.getByRole('button', { name: 'Probe' }).query() ? 1 : 0)).toBe(1);
    expect(buttonBackground()).toBe(expected('light', 'primary'));
  });
});
