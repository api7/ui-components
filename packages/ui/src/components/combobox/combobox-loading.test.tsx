import {
  Combobox,
  type ComboboxPage,
  type ComboboxProps,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxValue,
} from './combobox';
import { ConfigProvider } from '@/config/config-provider';
import { act, StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

interface Item {
  id: string;
  label: string;
}

const alpha = { id: 'a', label: 'Alpha' };
const beta = { id: 'b', label: 'Beta' };
const gamma = { id: 'c', label: 'Gamma' };
type Loader = NonNullable<ComboboxProps<Item>['loadItems']>;
type DistributiveOmit<T, K extends keyof T> = T extends unknown ? Omit<T, K> : never;

function deferred() {
  let resolve!: (value: ComboboxPage<Item>) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<ComboboxPage<Item>>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function Example(props: DistributiveOmit<ComboboxProps<Item, boolean>, 'children'>) {
  return (
    <Combobox itemToStringLabel={(item) => item.label} isItemEqualToValue={(a, b) => a.id === b.id} {...props}>
      {props.multiple ? (
        <ComboboxValue>
          {(value: Item[]) => (
            <ComboboxChips>
              {value.map((item) => (
                <ComboboxChip key={item.id}>{item.label}</ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label="Items" />
            </ComboboxChips>
          )}
        </ComboboxValue>
      ) : (
        <ComboboxInput aria-label="Items" />
      )}
      <ComboboxContent className="max-h-40">
        {(item: Item) => (
          <ComboboxItem key={item.id} value={item} disabled={item.id === 'disabled'}>
            {item.label}
          </ComboboxItem>
        )}
      </ComboboxContent>
    </Combobox>
  );
}

function scrollToEnd() {
  const popup = document.querySelector('[data-slot="combobox-content"]') as HTMLElement;
  popup.scrollTop = popup.scrollHeight;
  popup.dispatchEvent(new Event('scroll'));
}

describe('Combobox async loading', () => {
  it('loads on opening, shows loading instead of empty, and selects with the keyboard', async () => {
    const pending = deferred();
    const loadItems = vi.fn<Loader>(() => pending.promise);
    const onValueChange = vi.fn();
    const screen = await render(<Example loadItems={loadItems} onValueChange={onValueChange} />);
    expect(loadItems).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('combobox'));
    await expect.element(page.getByText('Loading options')).toBeVisible();
    await expect.element(page.getByText('No results')).not.toBeInTheDocument();
    await expect.poll(() => loadItems.mock.calls.length).toBe(1);
    expect(loadItems.mock.calls[0][0]).toMatchObject({ search: '', page: 1 });
    pending.resolve({ items: [alpha, beta], hasMore: false });
    await expect.element(page.getByRole('option', { name: 'Alpha' })).toBeVisible();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onValueChange.mock.calls[0][0]).toEqual(alpha);
    await expect.element(screen.getByRole('combobox')).toHaveValue('Alpha');
  });

  it('debounces search, discards obsolete responses, and does not filter remote matches again', async () => {
    const obsolete = deferred();
    const loadItems = vi.fn<Loader>(({ search }) =>
      search ? Promise.resolve({ items: [beta], hasMore: false }) : obsolete.promise
    );
    const screen = await render(<Example loadItems={loadItems} debounceMs={400} />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await expect.poll(() => loadItems.mock.calls.length).toBe(1);
    await userEvent.type(input, 'xyz');
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeVisible();
    expect(loadItems.mock.calls.map(([request]) => request.search)).toEqual(['', 'xyz']);
    expect(loadItems.mock.calls[0][0].signal.aborted).toBe(true);
    await act(async () => obsolete.resolve({ items: [alpha], hasMore: false }));
    await expect.element(page.getByRole('option', { name: 'Alpha' })).not.toBeInTheDocument();
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeVisible();
  });

  it('appends pages on scroll, prevents concurrent loads, and stops at hasMore=false', async () => {
    const second = deferred();
    const firstItems = Array.from({ length: 8 }, (_, i) => ({ id: String(i), label: `Item ${i}` }));
    const loadItems = vi.fn<Loader>(({ page: next }) =>
      next === 1 ? Promise.resolve({ items: firstItems, hasMore: true }) : second.promise
    );
    await render(<Example loadItems={loadItems} defaultOpen />);
    await expect.element(page.getByRole('option', { name: 'Item 0', exact: true })).toBeVisible();
    scrollToEnd();
    scrollToEnd();
    await expect.poll(() => loadItems.mock.calls.length).toBe(2);
    expect(loadItems.mock.calls[1][0].page).toBe(2);
    await expect.element(page.getByText('Loading options')).toBeVisible();
    second.resolve({ items: [beta], hasMore: false });
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeInTheDocument();
    expect(document.querySelectorAll('[role="option"]')).toHaveLength(9);
    scrollToEnd();
    expect(loadItems).toHaveBeenCalledTimes(2);
    await expect.element(page.getByRole('button', { name: 'Load more' })).not.toBeInTheDocument();
  });

  it('ignores an obsolete failure while a newer search succeeds', async () => {
    const obsolete = deferred();
    const loadItems = vi
      .fn<Loader>()
      .mockImplementationOnce(() => obsolete.promise)
      .mockResolvedValue({ items: [beta], hasMore: false });
    const screen = await render(<Example loadItems={loadItems} debounceMs={0} defaultOpen />);
    await expect.poll(() => loadItems.mock.calls.length).toBe(1);
    await userEvent.fill(screen.getByRole('combobox'), 'Beta');
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeVisible();
    await act(async () => obsolete.reject(new Error('Unavailable')));
    await expect.element(page.getByText('Could not load options.')).not.toBeInTheDocument();
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeVisible();
  });

  it('uses the latest loader without resetting pages when its callback identity changes', async () => {
    const first = vi.fn<Loader>().mockResolvedValue({ items: [alpha], hasMore: true });
    const next = vi.fn<Loader>().mockResolvedValue({ items: [beta], hasMore: false });
    const screen = await render(<Example loadItems={first} defaultOpen />);
    await expect.element(page.getByRole('option', { name: 'Alpha' })).toBeVisible();
    await screen.rerender(<Example loadItems={next} defaultOpen />);
    expect(next).not.toHaveBeenCalled();
    await userEvent.click(page.getByRole('button', { name: 'Load more' }));
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeVisible();
    await expect.element(page.getByRole('option', { name: 'Alpha' })).toBeVisible();
    expect(next.mock.calls[0][0].page).toBe(2);
  });

  it('forwards input refs and their React cleanup functions', async () => {
    const cleanup = vi.fn();
    const ref = vi.fn<(node: HTMLInputElement | null) => () => void>(() => cleanup);
    const screen = await render(
      <Combobox loadItems={async () => ({ items: [], hasMore: false })}>
        <ComboboxInput aria-label="Items" ref={ref} />
      </Combobox>
    );
    expect(ref).toHaveBeenCalledWith(screen.getByRole('combobox').element());
    await screen.unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it.each([false, true])('updates forwarded refs when a custom input remounts, async=%s', async (async) => {
    const cleanup = vi.fn();
    const ref = vi.fn<(node: HTMLInputElement | null) => () => void>(() => cleanup);
    const loadItems = async () => ({ items: [alpha], hasMore: true });
    function CustomInput({ inputKey }: { inputKey: string }) {
      return (
        <Combobox {...(async ? { loadItems } : { items: [alpha] })}>
          <ComboboxInput aria-label="Items" ref={ref} render={<input key={inputKey} />} />
        </Combobox>
      );
    }
    const screen = await render(<CustomInput inputKey="first" />);
    const first = screen.getByRole('combobox').element();
    await screen.rerender(<CustomInput inputKey="second" />);
    const second = screen.getByRole('combobox').element();
    expect(second).not.toBe(first);
    expect(ref.mock.calls.at(-1)?.[0]).toBe(second);
    expect(cleanup).toHaveBeenCalledTimes(1);
    await screen.unmount();
    expect(cleanup).toHaveBeenCalledTimes(2);
  });

  it('offers a keyboard accessible next-page action even when a page has no items', async () => {
    const loadItems = vi.fn<Loader>(({ page: next }) =>
      Promise.resolve({ items: next === 1 ? [] : [gamma], hasMore: next === 1 })
    );
    await render(<Example loadItems={loadItems} defaultOpen />);
    const more = page.getByRole('button', { name: 'Load more' });
    await expect.element(more).toBeVisible();
    await expect.element(page.getByText('No results')).not.toBeInTheDocument();
    (page.getByRole('combobox').element() as HTMLElement).focus();
    await userEvent.keyboard('{Tab}');
    await expect.element(more).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(page.getByRole('option', { name: 'Gamma' })).toBeVisible();
    await expect.element(page.getByRole('combobox')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect.element(page.getByRole('combobox')).toHaveValue('Gamma');
    expect(loadItems.mock.calls.map(([request]) => request.page)).toEqual([1, 2]);
  });

  it('keeps loaded options after failure and retries the same page without an automatic retry loop', async () => {
    const pending = deferred();
    const loadItems = vi
      .fn<Loader>()
      .mockResolvedValueOnce({ items: [alpha], hasMore: true })
      .mockRejectedValueOnce(new Error('Unavailable'))
      .mockImplementationOnce(() => pending.promise);
    await render(<Example loadItems={loadItems} defaultOpen />);
    await userEvent.click(page.getByRole('button', { name: 'Load more' }));
    await expect.element(page.getByText('Could not load options.')).toBeVisible();
    await expect.element(page.getByRole('option', { name: 'Alpha' })).toBeVisible();
    scrollToEnd();
    expect(loadItems).toHaveBeenCalledTimes(2);
    await userEvent.click(page.getByRole('button', { name: 'Retry' }));
    pending.resolve({ items: [beta], hasMore: false });
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeVisible();
    expect(loadItems.mock.calls.map(([request]) => request.page)).toEqual([1, 2, 2]);
  });

  it('retries an initial failure and localizes loading, error, retry, and empty states', async () => {
    const pending = deferred();
    const loadItems = vi
      .fn<Loader>()
      .mockImplementationOnce(() => pending.promise)
      .mockResolvedValue({ items: [], hasMore: false });
    await render(
      <ConfigProvider locale="zh-CN">
        <Example loadItems={loadItems} defaultOpen />
      </ConfigProvider>
    );
    await expect.element(page.getByText('正在加载选项')).toBeVisible();
    pending.reject(new Error('Unavailable'));
    await expect.element(page.getByText('无法加载选项。')).toBeVisible();
    await expect.element(page.getByText('无匹配结果')).not.toBeInTheDocument();
    await userEvent.click(page.getByRole('button', { name: '重试' }));
    await expect.element(page.getByText('无匹配结果')).toBeVisible();
    expect(loadItems.mock.calls.map(([request]) => request.page)).toEqual([1, 1]);
  });

  it('restarts pagination for a new search and when the search is cleared', async () => {
    const loadItems = vi.fn<Loader>(({ search, page: next }) =>
      Promise.resolve({ items: search ? [gamma] : next === 1 ? [alpha] : [beta], hasMore: !search && next === 1 })
    );
    const screen = await render(<Example loadItems={loadItems} debounceMs={0} />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.click(page.getByRole('button', { name: 'Load more' }));
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeVisible();
    await userEvent.fill(input, 'Gamma');
    await expect.element(page.getByRole('option', { name: 'Gamma' })).toBeVisible();
    await expect.element(page.getByRole('option', { name: 'Alpha' })).not.toBeInTheDocument();
    await userEvent.clear(input);
    await expect.element(page.getByRole('option', { name: 'Alpha' })).toBeVisible();
    expect(loadItems.mock.calls.map(([{ search, page: next }]) => [search, next])).toEqual([
      ['', 1],
      ['', 2],
      ['Gamma', 1],
      ['', 1],
    ]);
  });

  it('aborts a replaced data source and preserves the controlled selection', async () => {
    const obsolete = deferred();
    const loadItems = vi
      .fn<Loader>()
      .mockImplementationOnce(() => obsolete.promise)
      .mockResolvedValue({ items: [beta], hasMore: false });
    const screen = await render(<Example loadItems={loadItems} resetKey="one" value={alpha} defaultOpen />);
    await expect.poll(() => loadItems.mock.calls.length).toBe(1);
    await screen.rerender(<Example loadItems={loadItems} resetKey="two" value={alpha} defaultOpen />);
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeVisible();
    expect(loadItems.mock.calls[0][0].signal.aborted).toBe(true);
    await act(async () => obsolete.resolve({ items: [gamma], hasMore: false }));
    await expect.element(page.getByRole('option', { name: 'Gamma' })).not.toBeInTheDocument();
    await expect.element(screen.getByRole('combobox')).toHaveValue('Alpha');
  });

  it('aborts when closed or unmounted, refreshes on reopen, and tolerates StrictMode', async () => {
    const obsolete = deferred();
    const loadItems = vi
      .fn<Loader>()
      .mockImplementationOnce(() => obsolete.promise)
      .mockResolvedValue({ items: [beta], hasMore: false });
    const screen = await render(
      <StrictMode>
        <Example loadItems={loadItems} open />
      </StrictMode>
    );
    await expect.poll(() => loadItems.mock.calls.length).toBe(1);
    await screen.rerender(
      <StrictMode>
        <Example loadItems={loadItems} open={false} />
      </StrictMode>
    );
    expect(loadItems.mock.calls[0][0].signal.aborted).toBe(true);
    await screen.rerender(
      <StrictMode>
        <Example loadItems={loadItems} open />
      </StrictMode>
    );
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeVisible();
    await act(async () => obsolete.resolve({ items: [alpha], hasMore: false }));
    await expect.element(page.getByRole('option', { name: 'Alpha' })).not.toBeInTheDocument();
    await screen.unmount();
    expect(loadItems.mock.calls[1][0].signal.aborted).toBe(true);
  });

  it('does not fetch when disabled and cancels a pending debounce on close', async () => {
    const loadItems = vi.fn<Loader>().mockResolvedValue({ items: [alpha], hasMore: false });
    const screen = await render(<Example loadItems={loadItems} open disabled debounceMs={400} />);
    expect(loadItems).not.toHaveBeenCalled();
    await expect.element(page.getByRole('listbox')).toHaveAttribute('aria-busy', 'false');
    await expect.element(page.getByText('Loading options')).not.toBeInTheDocument();
    await screen.rerender(<Example loadItems={loadItems} open debounceMs={400} />);
    await expect.element(page.getByRole('option', { name: 'Alpha' })).toBeVisible();
    await userEvent.fill(screen.getByRole('combobox'), 'Beta');
    await screen.rerender(<Example loadItems={loadItems} open={false} debounceMs={400} />);
    expect(loadItems).toHaveBeenCalledTimes(1);
    expect(loadItems.mock.calls[0][0].signal.aborted).toBe(true);
  });

  it('clears loading when disabled during pagination and refreshes when enabled again', async () => {
    const pending = deferred();
    const loadItems = vi
      .fn<Loader>()
      .mockResolvedValueOnce({ items: [alpha], hasMore: true })
      .mockImplementationOnce(() => pending.promise)
      .mockResolvedValue({ items: [beta], hasMore: false });
    const screen = await render(<Example loadItems={loadItems} open value={alpha} />);
    const input = screen.getByRole('combobox').element();
    await userEvent.click(page.getByRole('button', { name: 'Load more' }));
    await expect.element(page.getByText('Loading options')).toBeVisible();
    await expect.element(page.getByRole('listbox')).toHaveAttribute('aria-busy', 'true');
    await screen.rerender(<Example loadItems={loadItems} open disabled value={alpha} />);
    expect(loadItems.mock.calls[1][0].signal.aborted).toBe(true);
    await expect.element(page.getByRole('listbox')).toHaveAttribute('aria-busy', 'false');
    await expect.element(page.getByText('Loading options')).not.toBeInTheDocument();
    await expect.element(page.getByRole('option', { name: 'Alpha' })).toBeVisible();
    expect(document.querySelector('[data-slot="combobox-pagination"]')).toBeNull();
    scrollToEnd();
    expect(loadItems).toHaveBeenCalledTimes(2);
    await expect.element(input).toHaveValue('Alpha');
    await act(async () => pending.resolve({ items: [gamma], hasMore: false }));
    await expect.element(page.getByRole('option', { name: 'Gamma' })).not.toBeInTheDocument();
    await screen.rerender(<Example loadItems={loadItems} open value={alpha} />);
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeVisible();
    expect(loadItems.mock.calls.map(([request]) => request.page)).toEqual([1, 2, 1]);
  });

  it('hides retry when disabled and refreshes the failed search when enabled again', async () => {
    const loadItems = vi
      .fn<Loader>()
      .mockRejectedValueOnce(new Error('Unavailable'))
      .mockResolvedValue({ items: [beta], hasMore: false });
    const screen = await render(<Example loadItems={loadItems} open />);
    await expect.element(page.getByRole('button', { name: 'Retry' })).toBeVisible();
    await screen.rerender(<Example loadItems={loadItems} open disabled />);
    expect(document.querySelector('[data-slot="combobox-pagination"]')).toBeNull();
    scrollToEnd();
    expect(loadItems).toHaveBeenCalledTimes(1);
    await screen.rerender(<Example loadItems={loadItems} open />);
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeVisible();
    expect(loadItems.mock.calls.map(([request]) => request.page)).toEqual([1, 1]);
  });

  it('keeps selected chips across searches, respects disabled options, and clears all selections', async () => {
    const disabled = { id: 'disabled', label: 'Unavailable' };
    const loadItems = vi.fn<Loader>(({ search }) =>
      Promise.resolve({ items: search ? [beta, disabled] : [alpha], hasMore: false })
    );
    const onValueChange = vi.fn();
    const screen = await render(
      <Example loadItems={loadItems} multiple defaultValue={[alpha]} onValueChange={onValueChange} debounceMs={0} />
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.type(input, 'Beta');
    await expect.element(page.getByRole('option', { name: 'Beta' })).toBeVisible();
    await userEvent.click(page.getByRole('option', { name: 'Unavailable' }), { force: true });
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(page.getByRole('option', { name: 'Beta' }));
    expect(onValueChange.mock.calls.at(-1)?.[0]).toEqual([alpha, beta]);
    await expect.element(screen.getByRole('button', { name: 'Remove Alpha' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Remove Alpha' }));
    expect(onValueChange.mock.calls.at(-1)?.[0]).toEqual([beta]);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onValueChange.mock.calls.at(-1)?.[0]).toEqual([]);
  });
});
