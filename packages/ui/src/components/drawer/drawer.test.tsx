import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from './drawer';
import { Checkbox } from '@/components/checkbox/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/radio-group/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/select/select';
import { Switch } from '@/components/switch/switch';
import { ConfigProvider } from '@/config/config-provider';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

// Polls until the popup's slide-in transition has settled, so a geometry
// assertion right after opening does not race the transform animation.
async function waitForStableRect(el: HTMLElement): Promise<DOMRect> {
  let previous: DOMRect | null = null;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const rect = el.getBoundingClientRect();
    if (previous && Math.abs(rect.x - previous.x) < 0.01 && Math.abs(rect.right - previous.right) < 0.01) {
      return rect;
    }
    previous = rect;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }
  return previous as DOMRect;
}

describe('Drawer', () => {
  it('opens without Base UI logging a console error about a missing Drawer.Viewport', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const screen = await render(
        <Drawer>
          <DrawerTrigger>Open</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Title</DrawerTitle>
            </DrawerHeader>
          </DrawerContent>
        </Drawer>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Open' }));
      await expect.element(page.getByRole('dialog')).toBeVisible();
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
    }
  });

  it('opens on trigger click, docks to the right edge of the viewport, and moves focus into the drawer', async () => {
    const screen = await render(
      <Drawer>
        <DrawerTrigger>Edit environment</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Edit environment</DrawerTitle>
            <DrawerDescription>Update the environment configuration.</DrawerDescription>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    );
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Edit environment' }));
    const dialog = page.getByRole('dialog', { name: 'Edit environment' });
    await expect.element(dialog).toBeVisible();
    await expect.element(dialog).toHaveAccessibleDescription('Update the environment configuration.');
    await expect.element(dialog).toHaveFocus();
    const rect = await waitForStableRect(dialog.element() as HTMLElement);
    expect(rect.right).toBeGreaterThanOrEqual(window.innerWidth - 1);
    expect(rect.right).toBeLessThanOrEqual(window.innerWidth + 1);
  });

  it('sizes the popup at 588px for size md, capped by the viewport width on narrower screens', async () => {
    const screen = await render(
      <Drawer open>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent size="md">
          <DrawerHeader>
            <DrawerTitle>Title</DrawerTitle>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    );
    void screen;
    const dialog = page.getByRole('dialog');
    await expect.element(dialog).toBeVisible();
    const rect = await waitForStableRect(dialog.element() as HTMLElement);
    // max-w-[100vw] caps the fixed 588px width whenever the viewport itself is
    // narrower, so the expected width tracks whichever constraint is tighter.
    const expectedWidth = Math.min(588, window.innerWidth);
    expect(rect.width).toBeGreaterThanOrEqual(expectedWidth - 1);
    expect(rect.width).toBeLessThanOrEqual(expectedWidth + 1);
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    const screen = await render(
      <Drawer>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Title</DrawerTitle>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    );
    const trigger = screen.getByRole('button', { name: 'Open' });
    await userEvent.click(trigger);
    await expect.element(page.getByRole('dialog')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });

  it('shows a close button labelled Close by default and lets closeLabel override it', async () => {
    const screen = await render(
      <Drawer open>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent closeLabel="Dismiss">
          <DrawerHeader>
            <DrawerTitle>Title</DrawerTitle>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    );
    void screen;
    await expect.element(page.getByRole('button', { name: 'Dismiss' })).toBeVisible();
  });

  it('localizes the close button label for zh-CN', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <Drawer open>
          <DrawerTrigger>Open</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Title</DrawerTitle>
            </DrawerHeader>
          </DrawerContent>
        </Drawer>
      </ConfigProvider>
    );
    void screen;
    await expect.element(page.getByRole('button', { name: '关闭' })).toBeVisible();
  });

  it('renders a named close button even without a DrawerHeader', async () => {
    const screen = await render(
      <Drawer open>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent>
          <DrawerBody>Body content with no header.</DrawerBody>
        </DrawerContent>
      </Drawer>
    );
    void screen;
    await expect.element(page.getByRole('button', { name: 'Close' })).toBeVisible();
  });

  it('does not render a close button when showCloseButton is false', async () => {
    const screen = await render(
      <Drawer open>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent showCloseButton={false}>
          <DrawerHeader>
            <DrawerTitle>Title</DrawerTitle>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    );
    void screen;
    await expect.element(page.getByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });

  it('is controllable via open and onOpenChange', async () => {
    const onOpenChange = vi.fn();
    const screen = await render(
      <Drawer open={false} onOpenChange={onOpenChange}>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Title</DrawerTitle>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    );
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it('renders a footer close action through DrawerClose', async () => {
    const screen = await render(
      <Drawer>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Title</DrawerTitle>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose>Cancel</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await expect.element(page.getByRole('dialog')).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'Cancel' }));
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  });

  it.each([false, 'trap-focus'] as const)(
    'renders no backdrop and leaves the page clickable when modal is %s',
    async (modal) => {
      const onOutsideClick = vi.fn();
      const screen = await render(
        <div>
          <button type="button" onClick={onOutsideClick}>
            Outside
          </button>
          <Drawer open modal={modal}>
            <DrawerTrigger>Open</DrawerTrigger>
            {/* Narrowed so the popup cannot fill the whole viewport width, leaving room to click outside it. */}
            <DrawerContent className="asu:w-40">
              <DrawerHeader>
                <DrawerTitle>Title</DrawerTitle>
              </DrawerHeader>
            </DrawerContent>
          </Drawer>
        </div>
      );
      void screen;
      await expect.element(page.getByRole('dialog')).toBeVisible();
      expect(document.querySelector('[data-slot="drawer-backdrop"]')).toBeNull();
      // Located by text: in trap-focus mode Base UI hides outside content from assistive
      // technology while still letting the pointer reach it.
      await userEvent.click(page.getByText('Outside'));
      expect(onOutsideClick).toHaveBeenCalledTimes(1);
    }
  );

  it('renders a backdrop for the default modal drawer', async () => {
    const screen = await render(
      <Drawer open>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Title</DrawerTitle>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    );
    void screen;
    await expect.element(page.getByRole('dialog')).toBeVisible();
    expect(document.querySelector('[data-slot="drawer-backdrop"]')).not.toBeNull();
  });

  // The drawer closes when it is swiped, and a swipe starts at a press on anything that is not a control it knows. A
  // switch is a span with a role, not a button, so a press on it was taken for the start of a swipe and its click never
  // came. The controls of the library that are not buttons tell the drawer to leave them alone.
  it.each([
    ['switch', 'Status'],
    ['checkbox', 'Allow'],
    ['radio', 'Use the upstream timeout'],
  ] as const)('takes a click on a %s inside it', async (role, name) => {
    const onChange = vi.fn();
    const screen = await render(
      <Drawer defaultOpen>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Edit</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            <Switch aria-label="Status" onCheckedChange={onChange} />
            <Checkbox aria-label="Allow" onCheckedChange={onChange} />
            <RadioGroup onValueChange={onChange}>
              <RadioGroupItem value="upstream" aria-label="Use the upstream timeout" />
            </RadioGroup>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    );
    await expect.element(page.getByRole('dialog', { name: 'Edit' })).toBeVisible();
    await userEvent.click(screen.getByRole(role, { name }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('takes a click on the option of a select that is opened inside it', async () => {
    const onChange = vi.fn();
    const screen = await render(
      <Drawer defaultOpen>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Edit</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            <Select onValueChange={onChange}>
              <SelectTrigger aria-label="Algorithm">
                <SelectValue placeholder="Choose" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="HS256">HS256</SelectItem>
                <SelectItem value="RS256">RS256</SelectItem>
              </SelectContent>
            </Select>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Algorithm' }));
    await userEvent.click(page.getByRole('option', { name: 'RS256' }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
