import { DataTable, type DataTableColumnDef } from './data-table';
import type { DataTableColumnFilter, DataTableFilterPanelProps } from './filter-header';
import {
  Combobox,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxItem,
} from '@/components/combobox/combobox';
import { ConfigProvider } from '@/config/config-provider';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

const data = [{ name: 'Alice' }, { name: 'Bob' }, { name: 'Carol' }];
const options = data.map(({ name }) => ({ value: name, label: name }));
const columns = (filter: DataTableColumnFilter): DataTableColumnDef<(typeof data)[number]>[] => [
  { accessorKey: 'name', header: 'Name', enableSorting: false, filterFn: 'oneOf', meta: { filter } },
];

function Panel({ value, onValueChange, reset, close }: DataTableFilterPanelProps) {
  return (
    <>
      {options.map(({ value: option }) => (
        <label key={option}>
          <input
            type="checkbox"
            checked={value.includes(option)}
            onChange={(event) =>
              onValueChange(event.target.checked ? [...value, option] : value.filter((item) => item !== option))
            }
          />
          {option}
        </label>
      ))}
      <button onClick={reset}>Reset</button>
      <button onClick={close}>Done</button>
      <button
        onClick={() => {
          onValueChange(['Bob']);
          close();
        }}
      >
        Choose Bob and close
      </button>
    </>
  );
}

const custom = (props: DataTableFilterPanelProps) => <Panel {...props} />;
const open = () => userEvent.click(page.getByRole('button', { name: /^Filter Name/ }));
const cells = () =>
  page
    .getByRole('cell')
    .elements()
    .map((cell) => cell.textContent);

describe('DataTable custom filters', () => {
  it('applies a custom panel immediately by default and resets it', async () => {
    await render(<DataTable columns={columns({ label: 'Name', render: custom })} data={data} hidePagination />);
    await open();
    await userEvent.click(page.getByRole('checkbox', { name: 'Alice' }));
    await expect.poll(cells).toEqual(['Alice']);
    await userEvent.click(page.getByRole('button', { name: 'Reset', exact: true }));
    await expect.poll(cells).toEqual(['Alice', 'Bob', 'Carol']);
    await userEvent.click(page.getByRole('button', { name: 'Done', exact: true }));
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  });

  it.each(['Escape', 'outside', 'trigger', 'Done'])('commits a draft once when dismissed by %s', async (dismiss) => {
    const onColumnFiltersChange = vi.fn();
    const onOpenChange = vi.fn();
    await render(
      <>
        <button>Outside</button>
        <DataTable
          columns={columns({ label: 'Name', render: custom, applyOn: 'close', onOpenChange })}
          data={data}
          hidePagination
          onColumnFiltersChange={onColumnFiltersChange}
        />
      </>
    );
    await open();
    await userEvent.click(page.getByRole('checkbox', { name: 'Alice' }));
    await userEvent.click(page.getByRole('checkbox', { name: 'Bob' }));
    expect(cells()).toEqual(['Alice', 'Bob', 'Carol']);
    expect(onColumnFiltersChange).not.toHaveBeenCalled();
    await expect.element(page.getByRole('button', { name: 'Filter Name, 2 selected' })).toBeVisible();
    if (dismiss === 'Escape') await userEvent.keyboard('{Escape}');
    else if (dismiss === 'outside') await userEvent.click(page.getByRole('button', { name: 'Outside' }));
    else if (dismiss === 'trigger') await open();
    else await userEvent.click(page.getByRole('button', { name: 'Done', exact: true }));
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    expect(onColumnFiltersChange).toHaveBeenCalledExactlyOnceWith([{ id: 'name', value: ['Alice', 'Bob'] }]);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    await expect.poll(cells).toEqual(['Alice', 'Bob']);
    await open();
    await expect.element(page.getByRole('checkbox', { name: 'Alice' })).toBeChecked();
    await expect.element(page.getByRole('checkbox', { name: 'Bob' })).toBeChecked();
    await userEvent.click(page.getByRole('button', { name: 'Reset', exact: true }));
    expect(cells()).toEqual(['Alice', 'Bob']);
    await userEvent.keyboard('{Escape}');
    await expect.poll(cells).toEqual(['Alice', 'Bob', 'Carol']);
  });

  it('commits the latest draft when change and close happen in the same event', async () => {
    const onColumnFiltersChange = vi.fn();
    await render(
      <DataTable
        columns={columns({ label: 'Name', render: custom, applyOn: 'close' })}
        data={data}
        hidePagination
        onColumnFiltersChange={onColumnFiltersChange}
      />
    );
    await open();
    await userEvent.click(page.getByRole('button', { name: 'Choose Bob and close' }));
    await expect.poll(cells).toEqual(['Bob']);
    expect(onColumnFiltersChange).toHaveBeenCalledExactlyOnceWith([{ id: 'name', value: ['Bob'] }]);
  });

  it('does not submit or reset pagination after opening without edits or undoing edits', async () => {
    const onColumnFiltersChange = vi.fn();
    const onPaginationChange = vi.fn();
    await render(
      <DataTable
        columns={columns({ label: 'Name', render: custom, applyOn: 'close' })}
        data={data}
        manualPagination
        rowCount={30}
        pagination={{ pageIndex: 2, pageSize: 3 }}
        onColumnFiltersChange={onColumnFiltersChange}
        onPaginationChange={onPaginationChange}
      />
    );
    await open();
    await userEvent.keyboard('{Escape}');
    await open();
    await userEvent.click(page.getByRole('checkbox', { name: 'Alice' }));
    await userEvent.click(page.getByRole('checkbox', { name: 'Alice' }));
    await userEvent.keyboard('{Escape}');
    expect(onColumnFiltersChange).not.toHaveBeenCalled();
    expect(onPaginationChange).not.toHaveBeenCalled();
  });

  it('supports deferred option menus, required defaults, and Reset', async () => {
    await render(
      <DataTable
        columns={columns({ label: 'Name', options, defaultValue: ['Alice', 'Bob'], applyOn: 'close' })}
        data={data}
        hidePagination
      />
    );
    await open();
    await userEvent.click(page.getByRole('menuitemcheckbox', { name: 'Alice' }));
    await expect.element(page.getByRole('menuitemcheckbox', { name: 'Bob' })).toHaveAttribute('aria-disabled', 'true');
    expect(cells()).toHaveLength(3);
    await userEvent.keyboard('{Escape}');
    await expect.poll(cells).toEqual(['Bob']);
    await open();
    await userEvent.click(page.getByRole('menuitem', { name: 'Reset' }));
    await expect.poll(cells).toEqual(['Alice', 'Bob', 'Carol']);
    await open();
    await expect.element(page.getByRole('menuitemcheckbox', { name: 'Alice' })).toBeChecked();
    await expect.element(page.getByRole('menuitemcheckbox', { name: 'Bob' })).toBeChecked();
  });

  it('keeps manual filtering controlled and resets the page only on commit', async () => {
    const onColumnFiltersChange = vi.fn();
    const onPaginationChange = vi.fn();
    await render(
      <DataTable
        columns={columns({ label: 'Name', render: custom, applyOn: 'close' })}
        data={data}
        manualFiltering
        manualPagination
        rowCount={30}
        columnFilters={[]}
        onColumnFiltersChange={onColumnFiltersChange}
        pagination={{ pageIndex: 2, pageSize: 3 }}
        onPaginationChange={onPaginationChange}
      />
    );
    await open();
    await userEvent.click(page.getByRole('checkbox', { name: 'Alice' }));
    expect(onPaginationChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onColumnFiltersChange).toHaveBeenCalledExactlyOnceWith([{ id: 'name', value: ['Alice'] }]);
    expect(onPaginationChange).toHaveBeenCalledExactlyOnceWith({ pageIndex: 0, pageSize: 3 });
    expect(cells()).toHaveLength(3);
    await open();
    await expect.element(page.getByRole('checkbox', { name: 'Alice' })).not.toBeChecked();
  });

  it('preserves an external update while an untouched panel is open', async () => {
    const onColumnFiltersChange = vi.fn();
    const filterColumns = columns({ label: 'Name', render: custom, applyOn: 'close' });
    const props = { columns: filterColumns, data, hidePagination: true, onColumnFiltersChange };
    const screen = await render(<DataTable {...props} columnFilters={[]} />);
    await open();
    await screen.rerender(<DataTable {...props} columnFilters={[{ id: 'name', value: ['Carol'] }]} />);
    await expect.element(page.getByRole('checkbox', { name: 'Carol' })).toBeChecked();
    await userEvent.keyboard('{Escape}');
    expect(onColumnFiltersChange).not.toHaveBeenCalled();
    await expect.poll(cells).toEqual(['Carol']);
    await open();
    await expect.element(page.getByRole('checkbox', { name: 'Carol' })).toBeChecked();
  });

  it('keeps a portalled Combobox inside the filter and dismisses it before committing the panel', async () => {
    const onColumnFiltersChange = vi.fn();
    await render(
      <DataTable
        columns={columns({
          label: 'Name',
          applyOn: 'close',
          render: ({ value, onValueChange }) => (
            <Combobox
              items={['Alice', 'Bob', 'Carol']}
              multiple
              value={value}
              onValueChange={(next, details) => {
                if (details.reason === 'escape-key') {
                  details.cancel();
                  details.allowPropagation();
                  return;
                }
                onValueChange(next);
              }}
            >
              <ComboboxChips>
                <ComboboxChipsInput aria-label="Choose names" />
              </ComboboxChips>
              <ComboboxContent>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxContent>
            </Combobox>
          ),
        })}
        data={data}
        hidePagination
        onColumnFiltersChange={onColumnFiltersChange}
      />
    );
    await open();
    const input = page.getByRole('combobox', { name: 'Choose names' });
    await userEvent.fill(input, 'Ali');
    await expect.element(page.getByRole('option', { name: 'Bob', exact: true })).not.toBeInTheDocument();
    await userEvent.click(page.getByRole('option', { name: 'Alice', exact: true }));
    await expect.element(page.getByRole('button', { name: 'Filter Name, 1 selected' })).toBeVisible();
    await userEvent.fill(input, 'Bob');
    await userEvent.click(page.getByRole('option', { name: 'Bob', exact: true }));
    await expect.element(page.getByRole('button', { name: 'Filter Name, 2 selected' })).toBeVisible();
    await userEvent.click(input);
    await expect.element(page.getByRole('listbox')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
    await expect.element(page.getByRole('dialog', { name: 'Filter Name', exact: true })).toBeVisible();
    expect(onColumnFiltersChange).not.toHaveBeenCalled();
    expect(cells()).toHaveLength(3);
    await expect.element(page.getByRole('button', { name: 'Filter Name, 2 selected' })).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    expect(onColumnFiltersChange).toHaveBeenCalledExactlyOnceWith([{ id: 'name', value: ['Alice', 'Bob'] }]);
    await expect.element(page.getByRole('button', { name: 'Filter Name, 2 selected' })).toHaveFocus();
  });

  it('localizes the custom panel and active trigger', async () => {
    await render(
      <ConfigProvider locale="zh-CN">
        <DataTable columns={columns({ label: 'Name', render: custom })} data={data} hidePagination />
      </ConfigProvider>
    );
    await userEvent.click(page.getByRole('button', { name: '筛选Name' }));
    await expect.element(page.getByRole('dialog', { name: '筛选Name' })).toBeVisible();
    await userEvent.click(page.getByRole('checkbox', { name: 'Alice' }));
    await expect.element(page.getByRole('button', { name: /筛选Name.*1/ })).toBeVisible();
  });
});
