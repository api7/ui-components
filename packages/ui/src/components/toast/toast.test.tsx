import { DEFAULT_TIMEOUT, Toaster, toast, toastManager } from './toast';
import { Button } from '@/components/button/button';
import { Dialog, DialogContent } from '@/components/dialog/dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/tooltip/tooltip';
import { ConfigProvider } from '@/config/config-provider';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

describe('Toast', () => {
  const addedIds: string[] = [];

  afterEach(() => {
    for (const id of addedIds.splice(0)) toast.dismiss(id);
  });

  it('renders a success toast with the given title', async () => {
    await render(<Toaster />);
    addedIds.push(toast.success('Saved'));
    await expect.poll(() => page.getByText('Saved').query()).not.toBeNull();
  });

  it('uses the destructive-subtle background for error toasts', async () => {
    await render(<Toaster />);
    addedIds.push(toast.error('Something failed'));
    await expect.poll(() => page.getByText('Something failed').first().query()).not.toBeNull();
    const container = page.getByText('Something failed').first().element().closest('[data-slot="toast"]');
    expect(container).toHaveClass('bg-destructive-subtle');
  });

  it('localizes the close button label', async () => {
    await render(<Toaster />);
    addedIds.push(toast.info('English label'));
    await expect.poll(() => page.getByText('English label').query()).not.toBeNull();
    const container = page.getByText('English label').element().closest('[data-slot="toast"]') as HTMLElement;
    expect(container.querySelector('button')).toHaveAttribute('aria-label', 'Close');
  });

  it('localizes the close button label in zh-CN', async () => {
    await render(
      <ConfigProvider locale="zh-CN">
        <Toaster />
      </ConfigProvider>
    );
    addedIds.push(toast.info('中文标题'));
    await expect.poll(() => page.getByText('中文标题').query()).not.toBeNull();
    const container = page.getByText('中文标题').element().closest('[data-slot="toast"]') as HTMLElement;
    expect(container.querySelector('button')).toHaveAttribute('aria-label', '关闭');
  });

  it('removes the toast when dismiss is called', async () => {
    await render(<Toaster />);
    const id = toast.success('Removable');
    await expect.poll(() => page.getByText('Removable').query()).not.toBeNull();
    toast.dismiss(id);
    await expect.poll(() => page.getByText('Removable').query()).toBeNull();
  });

  it('does not throw when called without a mounted Toaster', () => {
    expect(() => toast.dismiss(toast.info('Silent'))).not.toThrow();
  });

  it('defaults error to 15000ms and every other type to 3000ms, loading to 0', () => {
    expect(DEFAULT_TIMEOUT.error).toBe(15000);
    expect(DEFAULT_TIMEOUT.success).toBe(3000);
    expect(DEFAULT_TIMEOUT.info).toBe(3000);
    expect(DEFAULT_TIMEOUT.warning).toBe(3000);
    expect(DEFAULT_TIMEOUT.loading).toBe(0);
  });

  it('shows a loading toast that becomes a success toast once the promise resolves', async () => {
    await render(<Toaster />);
    let resolvePromise: (value: string) => void = vi.fn();
    const pending = new Promise<string>((resolve) => {
      resolvePromise = resolve;
    });

    void toast.promise(pending, {
      loading: 'Saving...',
      success: (result) => `Saved: ${result}`,
      error: 'Failed',
    });

    await expect.poll(() => page.getByText('Saving...').query()).not.toBeNull();
    resolvePromise('done');
    await expect.poll(() => page.getByText('Saved: done').query()).not.toBeNull();
  });

  it('renders each toast once when several Toasters are mounted', async () => {
    await render(
      <>
        <Toaster />
        <Toaster />
      </>
    );
    addedIds.push(toast.success('Only once'));
    await expect.poll(() => page.getByText('Only once').query()).not.toBeNull();
    expect(document.querySelectorAll('[data-slot="toaster"]')).toHaveLength(1);
  });

  it('hands over to the next Toaster when the first one unmounts', async () => {
    function Harness({ showFirst }: { showFirst: boolean }) {
      return (
        <>
          {showFirst && <Toaster />}
          <Toaster />
        </>
      );
    }
    const screen = await render(<Harness showFirst />);
    await screen.rerender(<Harness showFirst={false} />);
    addedIds.push(toast.success('Still shown'));
    await expect.poll(() => page.getByText('Still shown').query()).not.toBeNull();
    expect(document.querySelectorAll('[data-slot="toaster"]')).toHaveLength(1);
  });

  it('replaces toast with the same id', async () => {
    await render(<Toaster />);
    addedIds.push(toast.success('A', { id: 'x' }));
    await expect.poll(() => page.getByText('A').query()).not.toBeNull();
    addedIds.push(toast.success('B', { id: 'x' }));
    await expect.poll(() => page.getByText('B').query()).not.toBeNull();
    await expect.poll(() => page.getByText('A').query()).toBeNull();
  });

  it('respects the limit prop to show only the newest toasts', async () => {
    await render(<Toaster limit={1} />);
    addedIds.push(toast.success('First'));
    addedIds.push(toast.success('Second'));
    await expect.poll(() => page.getByText('Second').query()).not.toBeNull();
    const secondToast = page.getByText('Second').element().closest('[data-slot="toast"]') as HTMLElement | null;
    await expect.element(secondToast).not.toHaveAttribute('data-limited');
    const firstToastEl = page.getByText('First').element().closest('[data-slot="toast"]') as HTMLElement | null;
    await expect.element(firstToastEl).toHaveAttribute('data-limited');
    await expect.element(firstToastEl).not.toBeVisible();
  });

  it('sets timeout to 15000 and priority to high for error toasts', () => {
    const addSpy = vi.spyOn(toastManager, 'add');
    addedIds.push(toast.error('Broke'));
    expect(addSpy).toHaveBeenCalledWith(expect.objectContaining({ timeout: 15000, priority: 'high' }));
    addSpy.mockRestore();
  });

  it('sets high priority on the error state of a promise toast', () => {
    const promiseSpy = vi.spyOn(toastManager, 'promise');
    const pending = new Promise<string>(() => undefined);
    toast.promise(pending, { loading: 'Saving', success: 'Saved', error: 'Failed' });
    expect(promiseSpy).toHaveBeenCalledWith(
      pending,
      expect.objectContaining({
        loading: expect.objectContaining({ priority: undefined }),
        error: expect.objectContaining({ type: 'error', priority: 'high' }),
      })
    );
    promiseSpy.mockRestore();
    toast.dismiss();
  });

  it('appends a caller-supplied action className to the button styles', async () => {
    await render(<Toaster />);
    addedIds.push(toast.error('Broke', { action: { className: 'ml-2', children: 'Retry' } }));
    const retry = page.getByText('Retry');
    await expect.element(retry).toHaveClass('ml-2');
    await expect.element(retry).toHaveClass('self-start');
  });

  it('does not set high priority for non-error toasts', () => {
    const addSpy = vi.spyOn(toastManager, 'add');
    addedIds.push(toast.success('Fine'));
    expect(addSpy).toHaveBeenCalledWith(expect.objectContaining({ timeout: 3000, priority: undefined }));
    addSpy.mockRestore();
  });

  it('keeps the toast viewport above a modal dialog backdrop, with the close button clickable', async () => {
    await render(
      <>
        <Dialog defaultOpen>
          <DialogContent>Modal content</DialogContent>
        </Dialog>
        <Toaster />
      </>
    );
    addedIds.push(toast.info('Above the modal'));
    await expect.poll(() => page.getByText('Above the modal').query()).not.toBeNull();
    const toastEl = page.getByText('Above the modal').element().closest('[data-slot="toast"]') as HTMLElement;
    await expect.element(toastEl).toBeVisible();
    await userEvent.hover(toastEl);
    const closeButton = toastEl.querySelector('[aria-label="Close"]') as HTMLElement;
    await expect.element(closeButton).toBeVisible();
    await userEvent.click(closeButton);
    await expect.poll(() => page.getByText('Above the modal').query()).toBeNull();
  });
});

const positions = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'] as const;

describe('Toast customization', () => {
  const initialViewport = { width: window.innerWidth, height: window.innerHeight };

  afterEach(async () => {
    toast.dismiss();
    await page.viewport(initialViewport.width, initialViewport.height);
  });

  it.each(positions)('positions and stacks notifications at %s', async (position) => {
    await page.viewport(800, 600);
    await render(<Toaster position={position} limit={2} />);
    toast.info('First notification', { duration: 0 });
    toast.info('Second notification', { duration: 0 });
    toast.info('Newest notification', { duration: 0 });
    const region = page.getByRole('region', { name: 'Notifications' });
    const newest = region.getByText('Newest notification');
    const second = region.getByText('Second notification');
    await expect.element(newest).toBeVisible();
    await expect.element(second).toBeVisible();
    await expect.element(region.getByText('First notification')).not.toBeVisible();
    const bounds = region.element().getBoundingClientRect();
    if (position.endsWith('left')) expect(bounds.left).toBe(16);
    else if (position.endsWith('right')) expect(window.innerWidth - bounds.right).toBe(16);
    else expect(bounds.left + bounds.width / 2).toBe(window.innerWidth / 2);
    if (position.startsWith('top')) {
      expect(bounds.top).toBe(16);
      expect(newest.element().getBoundingClientRect().bottom).toBeLessThan(
        second.element().getBoundingClientRect().top
      );
    } else {
      expect(window.innerHeight - bounds.bottom).toBe(16);
      expect(newest.element().getBoundingClientRect().top).toBeGreaterThan(
        second.element().getBoundingClientRect().bottom
      );
    }
  });

  it.each(['top-center', 'bottom-center'] as const)(
    'keeps a custom-width %s viewport centered after resizing',
    async (position) => {
      await page.viewport(1024, 640);
      await render(<Toaster position={position} slotProps={{ viewport: { style: { width: 480 } } }} />);
      toast.info('Centered notification', { duration: 0 });
      const region = page.getByRole('region', { name: 'Notifications' });
      await expect.element(region.getByText('Centered notification')).toBeVisible();
      for (const width of [1024, 640]) {
        await page.viewport(width, 640);
        const bounds = region.element().getBoundingClientRect();
        expect(bounds.width).toBe(480);
        expect(bounds.left + bounds.width / 2).toBe(width / 2);
      }
    }
  );

  it.each([
    { locale: 'en-US' as const, label: 'Notifications', close: 'Close' },
    { locale: 'zh-CN' as const, label: '通知', close: '关闭' },
  ])(
    'localizes the region and close control in $locale, including legacy overrides',
    async ({ locale, label, close }) => {
      const screen = await render(
        <ConfigProvider locale={locale}>
          <Toaster />
        </ConfigProvider>
      );
      toast.info('Localized notification', { duration: 0 });
      const region = page.getByRole('region', { name: label });
      await expect.element(region).toBeVisible();
      await userEvent.hover(region);
      await expect.element(region.getByRole('button', { name: close })).toBeVisible();
      await screen.rerender(
        <ConfigProvider locale={locale} messages={{ toast: { close: 'Dismiss message' } }}>
          <Toaster />
        </ConfigProvider>
      );
      await expect.element(region.getByRole('button', { name: 'Dismiss message' })).toBeVisible();
      await screen.rerender(
        <ConfigProvider locale={locale} messages={{ toast: { notifications: 'Updates', close: 'Dismiss update' } }}>
          <Toaster />
        </ConfigProvider>
      );
      await expect.element(page.getByRole('region', { name: 'Updates' })).toBeVisible();
      await expect.element(page.getByRole('button', { name: 'Dismiss update' })).toBeVisible();
    }
  );

  it('forwards per-type styles, attributes, handlers and refs without losing announcements or focus behavior', async () => {
    await page.viewport(800, 600);
    const viewportRef = createRef<HTMLDivElement>();
    const rootRef = createRef<HTMLDivElement>();
    const iconRef = createRef<SVGSVGElement>();
    const titleRef = createRef<HTMLHeadingElement>();
    const descriptionRef = createRef<HTMLParagraphElement>();
    const onFocus = vi.fn();
    const onClick = vi.fn();
    await render(
      <Toaster
        slotProps={{
          viewport: {
            ref: viewportRef,
            'aria-label': 'Activity',
            'data-testid': 'activity',
            style: { width: 420 },
            onFocus,
          },
          root: ({ type, id }) => ({
            ref: type === 'success' ? rootRef : undefined,
            'data-notification': id,
            'data-type-name': type,
            className: 'rounded-xl',
            style: { borderRadius: type === 'success' ? 20 : 12 },
            onClick,
          }),
          icon: { ref: iconRef, 'data-testid': 'status-icon', className: 'size-5' },
          title: {
            ref: titleRef,
            'data-testid': 'notification-title',
            className: 'font-bold',
            style: { fontSize: 18 },
          },
          description: { ref: descriptionRef, 'data-testid': 'notification-description', style: { marginTop: 6 } },
        }}
      />
    );
    const id = toast.success('Saved configuration', { description: 'Your changes are available.', duration: 0 });
    const region = page.getByRole('region', { name: 'Activity' });
    await expect.element(region.getByText('Saved configuration')).toBeVisible();
    expect(viewportRef.current).toBe(region.element());
    expect(rootRef.current).toHaveAttribute('data-notification', id);
    expect(rootRef.current).toHaveAttribute('data-type-name', 'success');
    expect(rootRef.current).toHaveStyle({ borderRadius: '20px' });
    expect(iconRef.current).toBe(region.getByTestId('status-icon').element());
    expect(titleRef.current).toHaveStyle({ fontSize: '18px' });
    expect(descriptionRef.current).toHaveStyle({ marginTop: '6px' });
    expect(region.element()).toHaveAttribute('aria-live', 'polite');
    expect(region.element().getBoundingClientRect().width).toBe(420);
    await userEvent.keyboard('{F6}');
    await expect.element(region).toHaveFocus();
    expect(onFocus).toHaveBeenCalled();
    await userEvent.click(region.getByText('Saved configuration'));
    expect(onClick).toHaveBeenCalledTimes(1);
    toast.warning('Review configuration', { duration: 0 });
    await expect.element(region.getByText('Review configuration')).toBeVisible();
    expect(region.element().querySelector('[data-type-name="warning"]')).toHaveStyle({ borderRadius: '12px' });
  });

  it.each(['pointer', 'Enter', 'Space'])('dismisses a tooltip-wrapped custom close control using $0', async (input) => {
    const closeRef = createRef<HTMLButtonElement>();
    const buttonRef = createRef<HTMLButtonElement>();
    const onSlotClick = vi.fn();
    const onButtonClick = vi.fn();
    await render(
      <Toaster
        slotProps={{
          close: {
            ref: closeRef,
            'data-testid': 'custom-close',
            onClick: onSlotClick,
            render: (props) => (
              <Tooltip>
                <TooltipTrigger
                  render={<Button {...props} render={<button ref={buttonRef} onClick={onButtonClick} />} />}
                />
                <TooltipContent positionerProps={{ style: { zIndex: 1020 } }}>Dismiss notification</TooltipContent>
              </Tooltip>
            ),
          },
        }}
      />
    );
    toast.info('Custom notification', { duration: 0 });
    const close = page.getByTestId('custom-close');
    await expect.element(close).toBeVisible();
    expect(closeRef.current).toBe(close.element());
    expect(buttonRef.current).toBe(close.element());
    if (input === 'pointer') {
      await userEvent.hover(close);
      await expect.element(close).toHaveAccessibleName('Close');
      await expect.element(page.getByText('Dismiss notification')).toBeVisible();
      await userEvent.click(close);
    } else {
      await userEvent.keyboard('{F6}{Tab}{Tab}');
      await expect.element(close).toHaveFocus();
      await expect.element(close).toHaveAccessibleName('Close');
      await userEvent.keyboard(input === 'Enter' ? '{Enter}' : ' ');
    }
    await expect.element(page.getByText('Custom notification')).not.toBeInTheDocument();
    expect(onSlotClick).toHaveBeenCalledTimes(1);
    expect(onButtonClick).toHaveBeenCalledTimes(1);
  });

  it('updates per-type slot props when a promise settles', async () => {
    let resolve: (value: string) => void = vi.fn();
    const pending = new Promise<string>((done) => {
      resolve = done;
    });
    await render(
      <Toaster
        slotProps={{ root: ({ type }) => ({ 'data-testid': 'promise-toast', 'data-notification-type': type }) }}
      />
    );
    void toast.promise(pending, { loading: 'Saving changes', success: 'Changes saved', error: 'Could not save' });
    await expect.element(page.getByTestId('promise-toast')).toHaveAttribute('data-notification-type', 'loading');
    resolve('done');
    await expect.element(page.getByTestId('promise-toast')).toHaveAttribute('data-notification-type', 'success');
    await expect.element(page.getByText('Changes saved')).toBeVisible();
  });

  it('composes an element close control and honors explicit handler cancellation', async () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    const screen = await render(
      <Toaster
        slotProps={{
          close: {
            render: <Button ref={ref} variant="ghost" onClick={onClick} />,
            onClick: (event) => event.preventBaseUIHandler(),
          },
        }}
      />
    );
    toast.info('Keep until confirmed', { duration: 0 });
    const region = page.getByRole('region', { name: 'Notifications' });
    await userEvent.hover(region);
    const close = region.getByRole('button', { name: 'Close' });
    await userEvent.click(close);
    expect(ref.current).toBe(close.element());
    expect(onClick).toHaveBeenCalledTimes(1);
    await expect.element(region.getByText('Keep until confirmed')).toBeVisible();
    await screen.rerender(
      <Toaster slotProps={{ close: { render: <Button ref={ref} variant="ghost" onClick={onClick} /> } }} />
    );
    await userEvent.click(close);
    await expect.element(region.getByText('Keep until confirmed')).not.toBeInTheDocument();
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it.each([false, true])('honors disabled swipe dismissal: %s', async (disabled) => {
    const onPointerDown = vi.fn();
    await render(<Toaster slotProps={{ root: { swipeDirection: disabled ? [] : ['left'], onPointerDown } }} />);
    toast.info('Swipe notification', { duration: 0 });
    const title = page.getByText('Swipe notification');
    await expect.element(title).toBeVisible();
    const target = document.createElement('div');
    target.style.cssText = 'position: fixed; top: 120px; left: 0; width: 10px; height: 10px;';
    document.body.append(target);
    try {
      await userEvent.dragAndDrop(title, target, { steps: 10 });
      expect(onPointerDown).toHaveBeenCalledTimes(1);
      if (disabled) await expect.element(title).toBeVisible();
      else await expect.element(title).not.toBeInTheDocument();
    } finally {
      target.remove();
    }
  });

  it.each(positions.flatMap((position) => ['light', 'dark'].map((theme) => ({ position, theme }))))(
    'keeps customized long messages inside a narrow $theme $position viewport',
    async ({ position, theme }) => {
      const size = { width: window.innerWidth, height: window.innerHeight };
      const previousTheme = document.documentElement.dataset.theme;
      document.documentElement.dataset.theme = theme;
      await page.viewport(320, 640);
      try {
        await render(
          <Toaster
            position={position}
            slotProps={{ viewport: { style: { width: 480 } }, root: { className: 'wrap-anywhere' } }}
          />
        );
        const title = 'A long notification title with details that must remain readable';
        const description = 'https://example.com/' + 'long-resource-identifier'.repeat(8);
        toast.info(title, { description, duration: 0 });
        const region = page.getByRole('region', { name: 'Notifications' });
        await expect.element(region.getByText(description)).toBeVisible();
        const bounds = region.element().getBoundingClientRect();
        expect(bounds.left).toBeGreaterThanOrEqual(16);
        expect(bounds.right).toBeLessThanOrEqual(304);
        if (position.startsWith('top')) expect(bounds.top).toBe(16);
        else expect(bounds.bottom).toBe(624);
        expect(region.element().scrollWidth).toBeLessThanOrEqual(bounds.width);
        await userEvent.hover(region);
        const close = region.getByRole('button', { name: 'Close' });
        await expect.element(close).toBeVisible();
        await userEvent.click(close);
        await expect.element(region.getByText(title)).not.toBeInTheDocument();
      } finally {
        await page.viewport(size.width, size.height);
        if (previousTheme === undefined) delete document.documentElement.dataset.theme;
        else document.documentElement.dataset.theme = previousTheme;
      }
    }
  );
});
