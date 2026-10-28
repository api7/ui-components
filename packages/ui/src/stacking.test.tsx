import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem } from '@/components/combobox/combobox';
import { Dialog, DialogContent, DialogTrigger } from '@/components/dialog/dialog';
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/drawer/drawer';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/menu/menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/popover/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/select/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/tooltip/tooltip';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

// A page of an application with a sticky header and a content block that both have a z-index, like
// a typical layout. The trigger sits below them and the popups open upward over them. The rule of
// the page is that the popups render into the body without a stacking context of the application,
// so they have to carry their own z-index. A root element with a higher z-index is the
// application's to isolate, as the README says.
const layers = { position: 'sticky', top: 0, zIndex: 40, height: 160 } as const;

function App({ children }: { children: ReactNode }) {
  return (
    <div style={{ height: 700 }}>
      <header style={{ ...layers, background: 'rgb(255, 0, 0)' }}>Header</header>
      <div style={{ ...layers, position: 'relative', background: 'rgb(0, 0, 255)' }}>Content</div>
      <div style={{ position: 'absolute', top: 330, left: 32 }}>{children}</div>
    </div>
  );
}

// True when the element at the middle of the popup's top edge belongs to the popup.
function onTop(selector: string): boolean {
  const popup = document.querySelector(selector) as HTMLElement;
  const rect = popup.getBoundingClientRect();
  const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + 10);
  return !!hit && popup.contains(hit);
}

async function expectOnTop(trigger: ReturnType<typeof page.getByRole>, selector: string) {
  await userEvent.click(trigger);
  await expect.poll(() => document.querySelector(selector)).not.toBeNull();
  // The popup finishes its opening transition before the position is read.
  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(onTop(selector)).toBe(true);
}

describe('popups above the application layers', () => {
  it('a Popover', async () => {
    await render(
      <App>
        <Popover>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent side="top" sideOffset={8} className="h-60">
            Body
          </PopoverContent>
        </Popover>
      </App>
    );
    await expectOnTop(page.getByRole('button', { name: 'Open' }), '[data-slot=popover-content]');
  });

  it('a Menu', async () => {
    await render(
      <App>
        <Menu>
          <MenuTrigger>Open</MenuTrigger>
          <MenuContent side="top">
            <MenuItem>Rename</MenuItem>
          </MenuContent>
        </Menu>
      </App>
    );
    await expectOnTop(page.getByRole('button', { name: 'Open' }), '[data-slot=menu-content]');
  });

  it('a Select', async () => {
    await render(
      <App>
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Choose" />
          </SelectTrigger>
          <SelectContent side="top" alignItemWithTrigger={false}>
            <SelectItem value="a">A</SelectItem>
          </SelectContent>
        </Select>
      </App>
    );
    await expectOnTop(page.getByRole('combobox'), '[data-slot=select-popup]');
  });

  it('a Combobox', async () => {
    await render(
      <App>
        <Combobox items={['HTTP', 'gRPC']}>
          <ComboboxInput placeholder="Search" />
          <ComboboxContent side="top">
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
      </App>
    );
    await expectOnTop(page.getByRole('combobox'), '[data-slot=combobox-content]');
  });

  it('a Tooltip', async () => {
    await render(
      <App>
        <Tooltip>
          <TooltipTrigger>Hover</TooltipTrigger>
          <TooltipContent side="top" sideOffset={8}>
            Tip
          </TooltipContent>
        </Tooltip>
      </App>
    );
    await userEvent.hover(page.getByRole('button', { name: 'Hover' }));
    await expect.poll(() => document.querySelector('[data-slot=tooltip-content]')).not.toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 400));
    // The tooltip is small and sits right above the trigger, so it is read at its own center.
    const rect = (document.querySelector('[data-slot=tooltip-content]') as HTMLElement).getBoundingClientRect();
    const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    expect(hit?.closest('[data-slot=tooltip-content]')).not.toBeNull();
  });

  it('a Dialog and its backdrop cover the header', async () => {
    await render(
      <App>
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>Body</DialogContent>
        </Dialog>
      </App>
    );
    await userEvent.click(page.getByRole('button', { name: 'Open' }));
    await expect.poll(() => document.querySelector('[data-slot=dialog-backdrop]')).not.toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 400));
    const hit = document.elementFromPoint(10, 10);
    expect(hit?.getAttribute('data-slot')).toBe('dialog-backdrop');
    expect(onTop('[data-slot=dialog-content]')).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.querySelector('[data-slot=dialog-content]')).toBeNull();
  });

  it('a Drawer and its backdrop cover the header', async () => {
    await render(
      <App>
        <Drawer>
          <DrawerTrigger>Open</DrawerTrigger>
          <DrawerContent>Body</DrawerContent>
        </Drawer>
      </App>
    );
    await userEvent.click(page.getByRole('button', { name: 'Open' }));
    await expect.poll(() => document.querySelector('[data-slot=drawer-content]')).not.toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(onTop('[data-slot=drawer-content]')).toBe(true);
    const hit = document.elementFromPoint(10, 10);
    expect(hit?.closest('header')).toBeNull();
  });
});
