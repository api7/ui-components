import { Cascader, type CascaderLoader, type CascaderOption } from './cascader';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/field/field';
import { ConfigProvider } from '@/config/config-provider';
import { StrictMode, act, createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

const options: readonly CascaderOption[] = [
  {
    value: 'books',
    label: 'Books',
    children: [
      { value: 0, label: 'Fiction', children: [{ value: 'new', label: 'New releases' }] },
      { value: 'history', label: 'History' },
      { value: 'hidden', label: 'Unavailable', disabled: true },
    ],
  },
  { value: 'music', label: 'Music', children: [{ value: 'new', label: 'New releases' }] },
  { value: 'closed', label: 'Closed', disabled: true },
];
const lazyOptions: readonly CascaderOption[] = [
  { value: 'books', label: 'Books', hasChildren: true },
  { value: 'music', label: 'Music', hasChildren: true },
];
const option = (name: string) => page.getByRole('option', { name, exact: true });
const trigger = () => page.getByRole('combobox');

function deferred() {
  let resolve!: (items: readonly CascaderOption[]) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<readonly CascaderOption[]>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('Cascader', () => {
  it('omits an empty search hint without leaving a header or changing lazy search', async () => {
    const load = vi.fn<CascaderLoader>().mockResolvedValue([{ value: 'history', label: 'History' }]);
    const screen = await render(<Cascader options={lazyOptions} loadChildren={load} searchable />);
    await trigger().click();
    await expect.element(page.getByText('Search includes loaded options only.')).toBeVisible();
    await screen.rerender(
      <ConfigProvider messages={{ cascader: { searchHint: '' } }}>
        <Cascader options={lazyOptions} loadChildren={load} searchable />
      </ConfigProvider>
    );
    await trigger().click();
    await expect.element(option('Books')).toBeVisible();
    expect(page.getByRole('dialog').element().querySelector(':scope > p')).toBeNull();
    await trigger().fill('history');
    await expect.element(option('Books / History')).not.toBeInTheDocument();
    expect(load).not.toHaveBeenCalled();
    await trigger().fill('');
    await option('Books').click();
    await expect.element(option('History')).toBeVisible();
    await trigger().fill('history');
    await expect.element(option('Books / History')).toBeVisible();
    expect(load).toHaveBeenCalledTimes(1);
    await option('Books / History').click();
    await expect.element(trigger()).toHaveValue('Books / History');
  });

  it('preserves expanded columns when equivalent options are recreated', async () => {
    const screen = await render(<Cascader options={options} />);
    await trigger().click();
    await option('Books').click();
    await option('Fiction').click();
    await screen.rerender(<Cascader options={structuredClone(options)} />);
    await expect.element(option('New releases')).toBeVisible();
  });

  it('preserves pending requests and cached children when equivalent options are recreated', async () => {
    const pending = deferred();
    const load = vi.fn<CascaderLoader>().mockReturnValue(pending.promise);
    const screen = await render(<Cascader options={lazyOptions} loadChildren={load} />);
    await trigger().click();
    await option('Books').click();
    await screen.rerender(<Cascader options={structuredClone(lazyOptions)} loadChildren={load} />);
    expect(load.mock.calls[0][0].signal.aborted).toBe(false);
    await act(() => pending.resolve([{ value: 'history', label: 'History' }]));
    await expect.element(option('History')).toBeVisible();
    await screen.rerender(<Cascader options={structuredClone(lazyOptions)} loadChildren={load} />);
    await option('Music').click();
    await option('Books').click();
    await expect.element(option('History')).toBeVisible();
    expect(load.mock.calls.filter(([request]) => request.path[0] === 'books')).toHaveLength(1);
  });

  it('invalidates lazy children when root option contents change', async () => {
    const load = vi.fn<CascaderLoader>().mockResolvedValue([{ value: 'history', label: 'History' }]);
    const screen = await render(<Cascader options={lazyOptions} loadChildren={load} />);
    await trigger().click();
    await option('Books').click();
    await expect.element(option('History')).toBeVisible();
    await screen.rerender(<Cascader options={[{ ...lazyOptions[0], label: 'Updated books' }]} loadChildren={load} />);
    await expect.element(option('History')).not.toBeInTheDocument();
    await option('Updated books').click();
    await expect.element(option('History')).toBeVisible();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('restores selection and clears search when the parent closes and reopens the popup', async () => {
    const props = { options, defaultValue: ['books', 'history'], searchable: true };
    const screen = await render(<Cascader {...props} open />);
    await option('Music').click();
    await expect.element(option('New releases')).toBeVisible();
    await trigger().fill('releases');
    await screen.rerender(<Cascader {...props} open={false} />);
    await expect.element(trigger()).toHaveValue('Books / History');
    await screen.rerender(<Cascader {...props} open />);
    await expect.element(trigger()).toHaveValue('');
    await expect.element(option('History')).toHaveAttribute('aria-selected', 'true');
    await expect.element(option('New releases')).not.toBeInTheDocument();
  });

  it('keeps an empty lazy branch unselectable unless intermediate selection is enabled', async () => {
    const load = vi.fn<CascaderLoader>().mockResolvedValue([]);
    const change = vi.fn();
    const props = { options: lazyOptions, loadChildren: load, onValueChange: change };
    const screen = await render(<Cascader {...props} />);
    await trigger().click();
    await option('Books').click();
    await expect.element(page.getByText('No options')).toBeVisible();
    await option('Books').click();
    expect(change).not.toHaveBeenCalled();
    expect(load).toHaveBeenCalledOnce();
    await screen.rerender(<Cascader {...props} changeOnSelect />);
    await option('Books').click();
    expect(change).toHaveBeenLastCalledWith(['books'], [lazyOptions[0]]);
  });

  it('formats unresolved and resolved paths without changing their submitted value', async () => {
    const displayValue = vi.fn((path, resolved) => resolved.at(-1)?.label ?? path.join(':'));
    const screen = await render(
      <form aria-label="Example">
        <Cascader options={[]} value={['books', 'history']} displayValue={displayValue} name="category" />
      </form>
    );
    await expect.element(trigger()).toHaveValue('books:history');
    expect(displayValue).toHaveBeenLastCalledWith(['books', 'history'], []);
    await screen.rerender(
      <form aria-label="Example">
        <Cascader options={options} value={['books', 'history']} displayValue={displayValue} name="category" />
      </form>
    );
    await expect.element(trigger()).toHaveValue('History');
    expect(displayValue).toHaveBeenLastCalledWith(['books', 'history'], [options[0], options[0].children![1]]);
    expect(new FormData(page.getByRole('form').element() as HTMLFormElement).get('category')).toBe(
      '["books","history"]'
    );
  });

  it('shows root loading separately from empty options and restores options after loading', async () => {
    const load = vi.fn<CascaderLoader>().mockResolvedValue([]);
    const screen = await render(<Cascader options={lazyOptions} loading loadChildren={load} />);
    await trigger().click();
    await expect.element(trigger()).toHaveAttribute('aria-busy', 'true');
    await expect.element(page.getByRole('status')).toHaveTextContent('Loading options');
    await expect.element(option('Books')).not.toBeInTheDocument();
    await expect.element(page.getByText('No options')).not.toBeInTheDocument();
    expect(load).not.toHaveBeenCalled();
    await screen.rerender(<Cascader options={lazyOptions} loadChildren={load} />);
    await expect.element(option('Books')).toBeVisible();
    await expect.element(trigger()).not.toHaveAttribute('aria-busy');
  });

  it('selects a full path with numeric values and restores its columns on reopening', async () => {
    const onValueChange = vi.fn();
    await render(<Cascader options={options} onValueChange={onValueChange} clearable />);
    await trigger().click();
    await option('Books').click();
    expect(onValueChange).not.toHaveBeenCalled();
    await option('Fiction').click();
    await expect
      .poll(() => {
        const element = option('New releases').element();
        const bounds = element.getBoundingClientRect();
        const viewport = element.closest('[data-slot="cascader-columns"]')!.getBoundingClientRect();
        return bounds.left >= viewport.left && bounds.right <= viewport.right;
      })
      .toBe(true);
    await option('New releases').click();
    expect(onValueChange).toHaveBeenLastCalledWith(['books', 0, 'new'], expect.any(Array));
    await expect.element(trigger()).toHaveValue('Books / Fiction / New releases');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await trigger().click();
    await expect.element(option('New releases')).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{Escape}');
    await page.getByRole('button', { name: 'Clear selection' }).click();
    expect(onValueChange).toHaveBeenLastCalledWith(null, []);
    await expect.element(trigger()).toHaveFocus();
  });

  it('commits an intermediate path and keeps its children available', async () => {
    const change = vi.fn();
    await render(<Cascader options={options} changeOnSelect onValueChange={change} />);
    await trigger().click();
    await option('Books').click();
    expect(change).toHaveBeenLastCalledWith(['books'], [options[0]]);
    await expect.element(option('History')).toBeVisible();
    await option('History').click();
    expect(change).toHaveBeenLastCalledWith(['books', 'history'], expect.any(Array));
  });

  it('keeps explicitly undefined values controlled and accepts parent resets', async () => {
    const change = vi.fn();
    const screen = await render(<Cascader options={options} value={undefined} onValueChange={change} />);
    await trigger().click();
    await option('Books').click();
    await option('History').click();
    expect(change).toHaveBeenCalledOnce();
    await expect.element(trigger()).toHaveValue('');
    await screen.rerender(<Cascader options={options} value={['music', 'new']} />);
    await expect.element(trigger()).toHaveValue('Music / New releases');
    await screen.rerender(<Cascader options={options} value={null} />);
    await expect.element(trigger()).toHaveValue('');
  });

  it('navigates columns with arrows, skips disabled options, and selects with Enter', async () => {
    await render(<Cascader options={options} />);
    (trigger().element() as HTMLElement).focus();
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{End}{Enter}');
    await expect.element(trigger()).toHaveValue('Books / History');
    await expect.element(trigger()).toHaveFocus();
  });

  it('supports parent navigation, typeahead, and Escape without selecting', async () => {
    const change = vi.fn();
    await render(<Cascader options={options} onValueChange={change} />);
    await trigger().click();
    await userEvent.keyboard('{ArrowRight}{ArrowLeft}m{ArrowRight}{Enter}');
    expect(change).toHaveBeenLastCalledWith(['music', 'new'], expect.any(Array));
    await trigger().click();
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger()).toHaveFocus();
  });

  it('searches full loaded paths without fetching unknown branches', async () => {
    const load = vi.fn<CascaderLoader>();
    const searchableOptions = [...options, { value: 'lazy', label: 'Unloaded', hasChildren: true }];
    await render(<Cascader options={searchableOptions} loadChildren={load} searchable />);
    await trigger().click();
    await trigger().fill('new');
    await expect.element(option('Books / Fiction / New releases')).toBeVisible();
    await expect.element(option('Music / New releases')).toBeVisible();
    expect(load).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowDown}{End}{Enter}');
    await expect.element(trigger()).toHaveValue('Music / New releases');
  });

  it('searches in the original input, preserves spaces, and restores the selection on Escape', async () => {
    const change = vi.fn();
    await render(
      <Cascader options={options} defaultValue={['books', 'history']} searchable clearable onValueChange={change} />
    );
    await expect.element(trigger()).toHaveValue('Books / History');
    await trigger().click();
    await expect.element(trigger()).toHaveFocus();
    await expect.element(page.getByRole('searchbox')).not.toBeInTheDocument();
    await option('Books').click();
    await expect.element(trigger()).toHaveFocus();
    await userEvent.keyboard('new releases');
    await expect.element(trigger()).toHaveValue('new releases');
    await expect.element(option('Music / New releases')).toBeVisible();
    await trigger().click();
    await expect.element(option('Music / New releases')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger()).toHaveValue('Books / History');
    expect(change).not.toHaveBeenCalled();
    await page.getByRole('button', { name: 'Clear selection' }).click();
    expect(change).toHaveBeenLastCalledWith(null, []);
    await expect.element(trigger()).toHaveValue('');
    await expect.element(trigger()).toHaveAttribute('placeholder', 'Choose an option');
    await expect.element(trigger()).toHaveFocus();
    await expect.element(page.getByRole('button', { name: 'Clear selection' })).not.toBeInTheDocument();
  });

  it('starts a new search when typing into a closed selected input', async () => {
    await render(<Cascader options={options} defaultValue={['books', 'history']} searchable />);
    (trigger().element() as HTMLInputElement).focus();
    await userEvent.keyboard('new');
    await expect.element(trigger()).toHaveValue('new');
    await expect.element(option('Music / New releases')).toBeVisible();
    await option('Music / New releases').click();
    await expect.element(trigger()).toHaveValue('Music / New releases');
    await expect.element(trigger()).toHaveFocus();
    await expect.element(page.getByRole('button', { name: 'Clear selection' })).not.toBeInTheDocument();
  });

  it('loads children on demand, deduplicates requests, and caches successful branches', async () => {
    const pending = deferred();
    const load = vi.fn<CascaderLoader>().mockReturnValue(pending.promise);
    await render(<Cascader options={lazyOptions} loadChildren={load} />);
    expect(load).not.toHaveBeenCalled();
    await trigger().click();
    await option('Books').click();
    await option('Books').click();
    expect(load).toHaveBeenCalledOnce();
    expect(load.mock.calls[0][0].path).toEqual(['books']);
    await expect.element(page.getByText('Loading options')).toBeVisible();
    await act(() => pending.resolve([{ value: 'history', label: 'History' }]));
    await option('History').click();
    await trigger().click();
    await expect.element(option('History')).toBeVisible();
    expect(load).toHaveBeenCalledOnce();
  });

  it('hydrates a selected lazy path before opening without emitting a change', async () => {
    const load = vi.fn<CascaderLoader>().mockResolvedValue([{ value: 'history', label: 'History' }]);
    const change = vi.fn();
    await render(
      <Cascader options={lazyOptions} loadChildren={load} value={['books', 'history']} onValueChange={change} />
    );
    await expect.element(trigger()).toHaveValue('Books / History');
    expect(change).not.toHaveBeenCalled();
    await trigger().click();
    await expect.element(option('History')).toHaveAttribute('aria-selected', 'true');
  });

  it('distinguishes failure from empty children and retries only on request', async () => {
    const load = vi.fn<CascaderLoader>().mockRejectedValueOnce(new Error('Offline')).mockResolvedValue([]);
    await render(<Cascader options={lazyOptions} loadChildren={load} changeOnSelect />);
    await trigger().click();
    await option('Books').click();
    await expect.element(page.getByText('Could not load options.')).toBeVisible();
    expect(load).toHaveBeenCalledOnce();
    await expect.element(page.getByText('No options')).not.toBeInTheDocument();
    await page.getByRole('button', { name: 'Retry' }).click();
    await expect.element(page.getByText('No options')).toBeVisible();
    expect(load).toHaveBeenCalledTimes(2);
    await expect.element(trigger()).toHaveValue('Books');
  });

  it.each([null, undefined, {}])('requires explicit retry after a non-array loader result: %j', async (result) => {
    const load = vi
      .fn<CascaderLoader>()
      .mockResolvedValueOnce(result as unknown as readonly CascaderOption[])
      .mockResolvedValue([{ value: 'history', label: 'History' }]);
    await render(<Cascader options={lazyOptions} loadChildren={load} />);
    await trigger().click();
    await option('Books').click();
    await expect.element(page.getByText('Could not load options.')).toBeVisible();
    expect(load).toHaveBeenCalledOnce();
    await page.getByRole('button', { name: 'Retry' }).click();
    await expect.element(option('History')).toBeVisible();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('aborts browsing requests on close and ignores results from an obsolete data source', async () => {
    const old = deferred();
    const fresh = deferred();
    const load = vi.fn<CascaderLoader>().mockReturnValueOnce(old.promise).mockReturnValue(fresh.promise);
    const screen = await render(<Cascader options={lazyOptions} loadChildren={load} resetKey="a" />);
    await trigger().click();
    await option('Books').click();
    const signal = load.mock.calls[0][0].signal;
    await userEvent.keyboard('{Escape}');
    expect(signal.aborted).toBe(true);
    await screen.rerender(<Cascader options={lazyOptions} loadChildren={load} resetKey="b" />);
    await trigger().click();
    await option('Books').click();
    await act(() => old.resolve([{ value: 'old', label: 'Old result' }]));
    await expect.element(option('Old result')).not.toBeInTheDocument();
    await act(() => fresh.resolve([{ value: 'fresh', label: 'Fresh result' }]));
    await expect.element(option('Fresh result')).toBeVisible();
  });

  it('aborts on disable and unmount, then can reload on enabling', async () => {
    const load = vi.fn<CascaderLoader>().mockImplementation(() => new Promise(() => {}));
    const screen = await render(<Cascader options={lazyOptions} loadChildren={load} />);
    await trigger().click();
    await option('Books').click();
    await screen.rerender(<Cascader options={lazyOptions} loadChildren={load} disabled />);
    expect(load.mock.calls[0][0].signal.aborted).toBe(true);
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await screen.rerender(<Cascader options={lazyOptions} loadChildren={load} />);
    await option('Books').click();
    await expect.poll(() => load.mock.calls.length).toBe(2);
    await screen.unmount();
    expect(load.mock.calls[1][0].signal.aborted).toBe(true);
  });

  it('preserves disabled and read-only values and respects a disabled Field', async () => {
    const screen = await render(
      <Field disabled>
        <FieldLabel>Category</FieldLabel>
        <Cascader options={options} defaultValue={['books']} clearable />
      </Field>
    );
    await expect.element(trigger()).toBeDisabled();
    await expect.element(page.getByRole('button', { name: 'Clear selection' })).not.toBeInTheDocument();
    await screen.rerender(<Cascader options={options} value={['books']} clearable readOnly />);
    await trigger().click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(trigger()).toHaveValue('Books');
  });

  it('connects Field labels, descriptions, invalid state and forwarded refs', async () => {
    const ref = createRef<HTMLInputElement>();
    await render(
      <Field invalid>
        <FieldLabel>Category</FieldLabel>
        <Cascader id="category" options={options} ref={ref} />
        <FieldDescription>Pick a category.</FieldDescription>
        <FieldError match>Required</FieldError>
      </Field>
    );
    expect(ref.current).toBe(trigger().element());
    await expect.element(trigger()).toHaveAccessibleName('Category');
    await expect.element(trigger()).toHaveAccessibleDescription('Pick a category. Required');
    await expect.element(trigger()).toHaveAttribute('aria-invalid', 'true');
    await page.getByText('Category', { exact: true }).click();
    await expect.element(page.getByRole('listbox')).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger()).toHaveFocus();
  });

  it('submits a JSON path and resets an uncontrolled selection with its form', async () => {
    await render(
      <form aria-label="Example">
        <Cascader name="category" options={options} defaultValue={['books']} changeOnSelect />
        <button type="reset">Reset</button>
      </form>
    );
    await trigger().click();
    await option('Music').click();
    await userEvent.keyboard('{Escape}');
    const form = page.getByRole('form').element() as HTMLFormElement;
    expect(new FormData(form).get('category')).toBe('["music"]');
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect.element(trigger()).toHaveValue('Books');
  });

  it('preserves Field focus and blur validation alongside consumer handlers', async () => {
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    await render(
      <>
        <Field data-testid="field" validationMode="onBlur" validate={() => 'Select a category'}>
          <FieldLabel>Category</FieldLabel>
          <Cascader options={options} onFocus={onFocus} onBlur={onBlur} />
          <FieldError />
        </Field>
        <button type="button">Next</button>
      </>
    );
    (trigger().element() as HTMLInputElement).focus();
    await expect.element(page.getByTestId('field')).toHaveAttribute('data-focused');
    expect(onFocus).toHaveBeenCalledOnce();
    await userEvent.tab();
    expect(onBlur).toHaveBeenCalledOnce();
    await expect.element(page.getByTestId('field')).not.toHaveAttribute('data-focused');
    await expect.element(page.getByText('Select a category')).toBeVisible();
    await expect.element(trigger()).toHaveAttribute('aria-invalid', 'true');
  });

  it('resets when the form reset handler also rerenders the parent', async () => {
    function Example() {
      const [resets, setResets] = useState(0);
      return (
        <form onReset={() => setResets((count) => count + 1)}>
          <Cascader options={options} defaultValue={['books']} changeOnSelect />
          <button type="reset">Reset {resets}</button>
        </form>
      );
    }
    await render(<Example />);
    await trigger().click();
    await option('Music').click();
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger()).toHaveValue('Music');
    await page.getByRole('button', { name: 'Reset 0' }).click();
    await expect.element(page.getByRole('button', { name: 'Reset 1' })).toBeVisible();
    await expect.element(trigger()).toHaveValue('Books');
  });

  it('uses locale messages and partial overrides', async () => {
    await render(
      <ConfigProvider locale="zh-CN" messages={{ cascader: { empty: '没有分类' } }}>
        <Cascader options={[]} searchable />
      </ConfigProvider>
    );
    await expect.element(trigger()).toHaveAttribute('placeholder', '请选择');
    await trigger().click();
    await expect.element(trigger()).toHaveAccessibleName('请选择');
    await expect.element(trigger()).toHaveFocus();
    await expect.element(page.getByText('没有分类')).toBeVisible();
  });

  it('respects a canceled native form reset', async () => {
    await render(
      <form onReset={(event) => event.preventDefault()}>
        <Cascader options={options} defaultValue={['books']} changeOnSelect />
        <button type="reset">Reset</button>
      </form>
    );
    await trigger().click();
    await option('Music').click();
    await userEvent.keyboard('{Escape}');
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect.element(trigger()).toHaveValue('Music');
  });

  it('supports controlled open state', async () => {
    function Example() {
      const [open, setOpen] = useState(false);
      return <Cascader options={options} open={open} onOpenChange={setOpen} />;
    }
    await render(<Example />);
    await trigger().click();
    await expect.element(option('Books')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  });

  it('scrolls a restored selection into view in a long level', async () => {
    const many = Array.from({ length: 40 }, (_, index) => ({ value: index, label: `Category ${index}` }));
    await render(<Cascader options={many} value={[35]} searchable />);
    await trigger().click();
    const selected = option('Category 35').element();
    const scroller = selected.parentElement!.parentElement!;
    await expect
      .poll(() => selected.getBoundingClientRect().bottom <= scroller.getBoundingClientRect().bottom)
      .toBe(true);
  });

  it('restores lazy values in StrictMode after its initial effect cleanup', async () => {
    const load = vi.fn<CascaderLoader>().mockResolvedValue([{ value: 'history', label: 'History' }]);
    await render(
      <StrictMode>
        <Cascader options={lazyOptions} value={['books', 'history']} loadChildren={load} />
      </StrictMode>
    );
    await expect.element(trigger()).toHaveValue('Books / History');
    expect(load.mock.calls.at(-1)?.[0].path).toEqual(['books']);
  });

  it('replaces an open data source without accepting its pending result', async () => {
    const old = deferred();
    const load = vi
      .fn<CascaderLoader>()
      .mockReturnValueOnce(old.promise)
      .mockResolvedValue([{ value: 'new', label: 'Fresh' }]);
    const screen = await render(
      <Cascader options={lazyOptions} loadChildren={load} value={['books', 'new']} defaultOpen resetKey="old" />
    );
    await expect.poll(() => load.mock.calls.length).toBe(1);
    await screen.rerender(
      <Cascader options={lazyOptions} loadChildren={load} value={['books', 'new']} defaultOpen resetKey="fresh" />
    );
    expect(load.mock.calls[0][0].signal.aborted).toBe(true);
    await act(() => old.resolve([{ value: 'new', label: 'Stale' }]));
    await expect.element(trigger()).toHaveValue('Books / Fresh');
    await expect.element(option('Stale')).not.toBeInTheDocument();
  });

  it('supports RTL column navigation', async () => {
    await render(
      <div dir="rtl">
        <Cascader options={options} popupProps={{ dir: 'rtl' }} />
      </div>
    );
    await trigger().click();
    await userEvent.keyboard('{ArrowLeft}{End}{Enter}');
    await expect.element(trigger()).toHaveValue('Books / History');
  });

  it('keeps lazy child caches distinct when sibling branches reuse a child value', async () => {
    const load = vi
      .fn<CascaderLoader>()
      .mockImplementation(async ({ path }) => [{ value: 'shared', label: `${path[0]} child` }]);
    await render(<Cascader options={lazyOptions} loadChildren={load} />);
    await trigger().click();
    await option('Books').click();
    await expect.element(option('books child')).toBeVisible();
    await option('Music').click();
    await expect.element(option('music child')).toBeVisible();
    await expect.element(option('books child')).not.toBeInTheDocument();
    await option('Books').click();
    await option('books child').click();
    expect(load).toHaveBeenCalledTimes(2);
    await expect.element(trigger()).toHaveValue('Books / books child');
  });
});
