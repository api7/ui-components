import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { ConfigProvider } from '@/config/config-provider';
import { Dialog, DialogContent } from '@/components/dialog/dialog';
import { DEFAULT_TIMEOUT, Toaster, toast, toastManager } from './toast';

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
    expect(container).toHaveClass('asu:bg-destructive-subtle');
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
      </ConfigProvider>,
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
      </>,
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
      }),
    );
    promiseSpy.mockRestore();
    toast.dismiss();
  });

  it('appends a caller-supplied action className to the button styles', async () => {
    await render(<Toaster />);
    addedIds.push(toast.error('Broke', { action: { className: 'asu:ml-2', children: 'Retry' } }));
    const retry = page.getByText('Retry');
    await expect.element(retry).toHaveClass('asu:ml-2');
    await expect.element(retry).toHaveClass('asu:self-start');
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
      </>,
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
