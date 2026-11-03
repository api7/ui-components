import { DataTable, type DataTableColumnDef } from './data-table';
import type { DataTableColumnFilter, DataTableFilterPanelProps } from './filter-header';
import { ConfigProvider } from '@/config/config-provider';
import type { ColumnFiltersState, ExpandedState, PaginationState, SortingState } from '@tanstack/react-table';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

interface Item {
  id: string;
  name: string;
  labels: string;
  resources: string[];
}
const data: Item[] = [
  { id: 'b', name: 'Beta', labels: 'config:blue', resources: ['/resources/b'] },
  { id: 'a', name: 'Alpha', labels: 'managed-by:api', resources: [] },
];
const columns: DataTableColumnDef<Item>[] = [
  { accessorKey: 'name', header: 'Name', size: 240 },
  { accessorKey: 'labels', header: 'Labels', size: 400 },
  { id: 'updated', header: 'Updated', size: 120, cell: () => 'Today' },
  { id: 'actions', header: 'Actions', size: 100, cell: () => <button>Edit</button> },
];
const pinning = { start: [], end: ['updated', 'actions'] };
const details = (row: { original: Item }) => <a href={row.original.resources[0]}>Affected resource</a>;
function required<T>(element: T | null | undefined): T {
  if (element == null) throw new Error('Missing element');
  return element;
}

describe('DataTable pinned columns', () => {
  it('keeps multiple end columns aligned during scrolling and removes the edge shadow at the end and after resize', async () => {
    const screen = await render(
      <div style={{ width: 480 }}>
        <DataTable columns={columns} data={data} columnPinning={pinning} />
      </div>
    );
    const container = required(screen.container.querySelector<HTMLElement>('[data-slot="table-container"]'));
    const actions = screen.getByRole('columnheader', { name: 'Actions' }).element();
    const updated = screen.getByRole('columnheader', { name: 'Updated' }).element();
    const name = screen.getByRole('columnheader', { name: 'Name' }).element();
    const cell = screen.getByRole('cell', { name: 'Edit' }).first().element();
    const right = actions.getBoundingClientRect().right;
    const nameLeft = name.getBoundingClientRect().left;
    expect(container.scrollWidth).toBeGreaterThan(container.clientWidth);
    // Collapsed borders suppress sticky cell shadows in Chromium even with a computed box-shadow.
    expect(getComputedStyle(screen.getByRole('table').element()).borderCollapse).toBe('separate');
    expect(Math.abs(right - container.getBoundingClientRect().right)).toBeLessThan(2);
    expect(actions.getBoundingClientRect().width).toBeCloseTo(100, 0);
    expect(Math.abs(updated.getBoundingClientRect().right - actions.getBoundingClientRect().left)).toBeLessThan(1);
    await expect.poll(() => getComputedStyle(updated, '::after').boxShadow).not.toBe('none');
    container.scrollLeft = 160;
    await expect.poll(() => name.getBoundingClientRect().left).toBeLessThan(nameLeft - 100);
    expect(actions.getBoundingClientRect().right).toBeCloseTo(right, 0);
    expect(cell.getBoundingClientRect().right).toBeCloseTo(right, 0);
    container.scrollLeft = container.scrollWidth;
    await expect.poll(() => getComputedStyle(updated, '::after').boxShadow).toBe('none');
    container.scrollLeft = 0;
    await expect.poll(() => getComputedStyle(updated, '::after').boxShadow).not.toBe('none');
    required(container.closest('[data-slot="data-table"]')?.parentElement).style.width = '1100px';
    await expect.poll(() => container.clientWidth).toBe(1100);
    await expect.poll(() => getComputedStyle(updated, '::after').boxShadow).toBe('none');
    await expect
      .poll(() => Math.abs(updated.getBoundingClientRect().right - actions.getBoundingClientRect().left))
      .toBeLessThan(1);
  });

  it('matches colgroup and skeleton widths to pinning order and reports custom header pin changes', async () => {
    const onChange = vi.fn();
    const movable: DataTableColumnDef<Item>[] = [
      {
        id: 'actions',
        size: 100,
        header: ({ column }) => (
          <button onClick={() => column.pin(column.getIsPinned() ? false : 'end')}>Move actions</button>
        ),
        cell: () => 'Edit',
      },
      ...columns.slice(0, 3),
    ];
    const table = (loading = false) => (
      <div style={{ width: 480 }}>
        <DataTable
          columns={movable}
          data={data}
          defaultColumnPinning={pinning}
          onColumnPinningChange={onChange}
          loading={loading}
        />
      </div>
    );
    const screen = await render(table());
    const header = screen.getByRole('columnheader', { name: 'Move actions' }).element();
    expect(header.getBoundingClientRect().width).toBeCloseTo(100, 0);
    expect(screen.container.querySelector('tbody tr')?.lastElementChild?.textContent).toBe('Edit');
    await screen.rerender(table(true));
    expect(
      required(screen.container.querySelector('tbody tr')?.lastElementChild).getBoundingClientRect().width
    ).toBeCloseTo(100, 0);
    await userEvent.click(screen.getByRole('button', { name: 'Move actions' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: [], end: ['updated'] });
    expect(getComputedStyle(header).position).toBe('static');
    await userEvent.click(screen.getByRole('button', { name: 'Move actions' }));
    expect(onChange).toHaveBeenLastCalledWith({ start: [], end: ['updated', 'actions'] });
    expect(getComputedStyle(header).position).toBe('sticky');
    expect(header.getBoundingClientRect().width).toBeCloseTo(100, 0);
  });

  it('supports start pinning, RTL edges, hidden headers and loading widths', async () => {
    const table = (loading: boolean) => (
      <div dir="rtl" style={{ width: 480 }}>
        <DataTable
          columns={columns}
          data={data}
          columnPinning={{ start: ['name'], end: ['actions'] }}
          loading={loading}
          showHeader={false}
        />
      </div>
    );
    const screen = await render(table(false));
    const container = required(screen.container.querySelector<HTMLElement>('[data-slot="table-container"]'));
    const beta = screen.getByRole('cell', { name: 'Beta' }).element();
    const actions = screen.getByRole('cell', { name: 'Edit' }).first().element();
    const betaRight = beta.getBoundingClientRect().right;
    expect(Math.abs(actions.getBoundingClientRect().left - container.getBoundingClientRect().left)).toBeLessThan(2);
    container.scrollLeft = -180;
    await expect.poll(() => getComputedStyle(beta, '::after').boxShadow).not.toBe('none');
    expect(beta.getBoundingClientRect().right).toBeCloseTo(betaRight, 0);
    await screen.rerender(table(true));
    expect(screen.container.querySelector('thead')).toBeNull();
    expect(screen.container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(16);
    const first = required(screen.container.querySelector('tbody td'));
    expect(first.getBoundingClientRect().width).toBeCloseTo(240, 0);
  });

  it('honors controlled pinning changes and preserves natural sizing for existing unsized tables', async () => {
    const screen = await render(<DataTable columns={columns} data={data} columnPinning={pinning} />);
    await screen.rerender(<DataTable columns={columns} data={data} columnPinning={{ start: [], end: [] }} />);
    expect(getComputedStyle(screen.getByRole('columnheader', { name: 'Actions' }).element()).position).toBe('static');
    await screen.rerender(<DataTable columns={[{ accessorKey: 'name', header: 'Name' }]} data={data} />);
    expect(getComputedStyle(screen.getByRole('table').element()).tableLayout).toBe('auto');
    expect(screen.container.querySelector('colgroup')).toBeNull();
  });
});

describe('DataTable detail rows', () => {
  it('expands only eligible rows with keyboard controls and stable identities across sorting and refresh', async () => {
    const table = (refreshing = false) => (
      <DataTable
        columns={columns}
        data={data.slice()}
        getRowId={(row) => row.id}
        renderExpandedRow={details}
        getRowCanExpand={(row) => row.original.resources.length > 0}
        refreshing={refreshing}
      />
    );
    const screen = await render(table());
    expect(screen.getByRole('button', { name: 'Expand row', exact: true }).elements()).toHaveLength(1);
    const parentRows = screen.container.querySelectorAll('tbody tr');
    expect(parentRows[0].getBoundingClientRect().height).toBeCloseTo(parentRows[1].getBoundingClientRect().height, 0);
    const toggle = screen.getByRole('button', { name: 'Expand row', exact: true });
    (toggle.element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    const collapse = screen.getByRole('button', { name: 'Collapse row' });
    await expect.element(collapse).toHaveAttribute('aria-expanded', 'true');
    const link = screen.getByRole('link', { name: 'Affected resource' }).element();
    expect(link.getAttribute('href')).toBe('/resources/b');
    expect(required(link.closest('td')).colSpan).toBe(5);
    expect(required(link.closest('tr')).id).toBe(collapse.element().getAttribute('aria-controls'));
    await userEvent.click(screen.getByRole('button', { name: 'Name', exact: true }));
    expect(screen.container.querySelectorAll('tbody tr')[0]?.textContent).toContain('Alpha');
    await screen.rerender(table(true));
    expect(screen.getByRole('link', { name: 'Affected resource' }).element()).toBe(link);
    await expect.element(screen.getByRole('status', { name: 'Loading' })).toBeVisible();
    expect(screen.container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(0);
    expect(screen.container.querySelector('[aria-busy="true"]')).not.toBeNull();
    await screen.rerender(table());
    await userEvent.click(screen.getByRole('button', { name: 'Collapse row' }));
    await expect.element(screen.getByRole('link', { name: 'Affected resource' })).not.toBeInTheDocument();
  });

  it('reports controlled changes without expanding until the parent updates; eligibility wins over expanded=true', async () => {
    const onExpandedChange = vi.fn();
    const table = (expanded: ExpandedState) => (
      <ConfigProvider locale="zh-CN">
        <DataTable
          columns={columns}
          data={data}
          getRowId={(row) => row.id}
          renderExpandedRow={details}
          getRowCanExpand={(row) => row.original.resources.length > 0}
          expanded={expanded}
          onExpandedChange={onExpandedChange}
        />
      </ConfigProvider>
    );
    const screen = await render(table({}));
    await userEvent.click(screen.getByRole('button', { name: '展开行', exact: true }));
    expect(onExpandedChange).toHaveBeenCalledWith({ b: true });
    expect(screen.getByRole('link').elements()).toHaveLength(0);
    await screen.rerender(table(true));
    expect(screen.getByRole('link').elements()).toHaveLength(1);
    await expect.element(screen.getByRole('button', { name: '收起行' })).toBeVisible();
  });

  it('counts parents only during pagination and spans expansion, empty and loading rows correctly without headers', async () => {
    const screen = await render(
      <DataTable
        columns={columns}
        data={data}
        getRowId={(row) => row.id}
        defaultExpanded={{ b: true }}
        renderExpandedRow={details}
        defaultPagination={{ pageIndex: 0, pageSize: 1 }}
        showHeader={false}
      />
    );
    expect(screen.container.querySelectorAll('tbody tr')).toHaveLength(2);
    await expect.element(screen.getByText('1-1 of 2')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByRole('link').elements()).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(screen.getByRole('link').elements()).toHaveLength(1);
    await screen.rerender(<DataTable columns={columns} data={[]} renderExpandedRow={details} showHeader={false} />);
    expect(screen.getByRole('cell', { name: 'No Data' }).element().getAttribute('colspan')).toBe('5');
    await screen.rerender(<DataTable columns={columns} data={data} renderExpandedRow={details} loading refreshing />);
    expect(screen.getByRole('status').elements()).toHaveLength(0);
    expect(screen.container.querySelector('tbody tr')?.children).toHaveLength(5);
  });
});

const labelFilter: DataTableColumnFilter = {
  label: 'Labels',
  applyOn: 'close',
  render: ({ value, onValueChange, reset, close }) => (
    <>
      <fieldset>
        <legend>config</legend>
        <label>
          <input
            type="checkbox"
            checked={value.includes('config:blue')}
            onChange={(e) =>
              onValueChange(
                e.target.checked ? [...value, 'config:blue'] : value.filter((item) => item !== 'config:blue')
              )
            }
          />
          blue
        </label>
      </fieldset>
      <fieldset>
        <legend>managed-by</legend>
        <label>
          <input
            type="checkbox"
            checked={value.includes('managed-by:api')}
            onChange={(e) =>
              onValueChange(
                e.target.checked ? [...value, 'managed-by:api'] : value.filter((item) => item !== 'managed-by:api')
              )
            }
          />
          api
        </label>
      </fieldset>
      <button onClick={reset}>Reset</button>
      <button onClick={close}>Done</button>
    </>
  ),
};
const filterColumns = (filter = labelFilter): DataTableColumnDef<Item>[] => [
  columns[0],
  { accessorKey: 'labels', header: 'Labels', filterFn: 'oneOf', meta: { filter } },
];

describe('DataTable custom filter panels', () => {
  it('commits drafts once on Escape, retains manual rows and resets server pagination only on commit', async () => {
    const onFilters = vi.fn();
    const onPagination = vi.fn();
    const onOpen = vi.fn();
    function Controlled() {
      const [filters, setFilters] = useState<ColumnFiltersState>([]);
      const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 2, pageSize: 10 });
      const [sorting, setSorting] = useState<SortingState>([]);
      return (
        <DataTable
          columns={filterColumns({ ...labelFilter, onOpenChange: onOpen })}
          data={data}
          manualFiltering
          manualSorting
          manualPagination
          rowCount={50}
          columnFilters={filters}
          onColumnFiltersChange={(next) => {
            onFilters(next);
            setFilters(next);
          }}
          pagination={pagination}
          onPaginationChange={(next) => {
            onPagination(next);
            setPagination(next);
          }}
          sorting={sorting}
          onSortingChange={setSorting}
        />
      );
    }
    const screen = await render(<Controlled />);
    await userEvent.click(screen.getByRole('button', { name: 'Name', exact: true }));
    expect(screen.container.querySelector('tbody tr')?.textContent).toContain('Beta');
    expect(onPagination).not.toHaveBeenCalled(); // Manual sorting keeps the app's page-reset policy.
    await userEvent.click(screen.getByRole('button', { name: 'Filter Labels', exact: true }));
    await userEvent.click(page.getByRole('checkbox', { name: 'blue' }));
    await userEvent.click(page.getByRole('checkbox', { name: 'api', exact: true }));
    expect(onFilters).not.toHaveBeenCalled();
    expect(onPagination).not.toHaveBeenCalled();
    await expect.element(screen.getByRole('button', { name: 'Filter Labels, 2 selected' })).toBeVisible();
    await userEvent.keyboard('{Escape}');
    expect(onFilters).toHaveBeenCalledTimes(1);
    expect(onFilters).toHaveBeenCalledWith([{ id: 'labels', value: ['config:blue', 'managed-by:api'] }]);
    expect(onPagination).toHaveBeenCalledExactlyOnceWith({ pageIndex: 0, pageSize: 10 });
    expect(onOpen.mock.calls).toEqual([[true], [false]]);
    await expect.element(screen.getByRole('button', { name: 'Filter Labels, 2 selected' })).toBeVisible();
    expect(screen.container.querySelectorAll('tbody tr')).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Filter Labels, 2 selected' }));
    await expect.element(page.getByRole('checkbox', { name: 'blue' })).toBeChecked();
    await userEvent.click(page.getByRole('button', { name: 'Reset', exact: true }));
    expect(onFilters).toHaveBeenCalledTimes(1);
    await expect.element(screen.getByRole('button', { name: 'Filter Labels', exact: true })).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'Done' }));
    expect(onFilters).toHaveBeenLastCalledWith([]);
  });

  it('commits the latest draft when a panel changes and closes in the same event', async () => {
    const onChange = vi.fn();
    const filter = {
      ...labelFilter,
      render: ({ onValueChange, close }: DataTableFilterPanelProps) => (
        <button
          onClick={() => {
            onValueChange(['config:blue']);
            close();
          }}
        >
          Choose blue
        </button>
      ),
    };
    const screen = await render(
      <DataTable columns={filterColumns(filter)} data={data} onColumnFiltersChange={onChange} />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Filter Labels', exact: true }));
    await userEvent.click(page.getByRole('button', { name: 'Choose blue' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith([{ id: 'labels', value: ['config:blue'] }]);
    expect(screen.container.querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('dismisses on outside click without changing a controlled value until its owner accepts the draft', async () => {
    const onChange = vi.fn();
    const table = (columnFilters: ColumnFiltersState) => (
      <div>
        <button>Outside</button>
        <DataTable
          columns={filterColumns()}
          data={data}
          columnFilters={columnFilters}
          manualFiltering
          onColumnFiltersChange={onChange}
        />
      </div>
    );
    const screen = await render(table([]));
    await userEvent.click(screen.getByRole('button', { name: 'Filter Labels', exact: true }));
    await userEvent.click(page.getByRole('checkbox', { name: 'blue' }));
    await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith([{ id: 'labels', value: ['config:blue'] }]);
    await expect.element(screen.getByRole('button', { name: 'Filter Labels', exact: true })).toBeVisible();
    await screen.rerender(table([{ id: 'labels', value: ['managed-by:api'] }]));
    await userEvent.click(screen.getByRole('button', { name: 'Filter Labels, 1 selected' }));
    await expect.element(page.getByRole('checkbox', { name: 'api', exact: true })).toBeChecked();
    await expect.element(page.getByRole('checkbox', { name: 'blue' })).not.toBeChecked();
    await userEvent.keyboard('{Escape}');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('supports immediate custom panels and close-to-apply option menus, including default/reset behavior', async () => {
    const screen = await render(
      <DataTable columns={filterColumns({ ...labelFilter, applyOn: 'change' })} data={data} />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Filter Labels', exact: true }));
    await userEvent.click(page.getByRole('checkbox', { name: 'blue' }));
    expect(screen.container.querySelectorAll('tbody tr')).toHaveLength(1);
    await userEvent.keyboard('{Escape}');
    const onChange = vi.fn();
    const menu = {
      label: 'Labels',
      applyOn: 'close' as const,
      defaultValue: ['config:blue', 'managed-by:api'],
      options: [
        { value: 'config:blue', label: 'Blue' },
        { value: 'managed-by:api', label: 'API' },
      ],
    };
    await screen.rerender(
      <DataTable columns={filterColumns(menu)} data={data} columnFilters={[]} onColumnFiltersChange={onChange} />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Filter Labels', exact: true }));
    await userEvent.click(page.getByRole('menuitemcheckbox', { name: 'API', exact: true }));
    await expect.element(page.getByRole('menuitemcheckbox', { name: 'Blue' })).toHaveAttribute('aria-disabled', 'true');
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(page.getByRole('menuitem', { name: 'Reset' }));
    expect(onChange).not.toHaveBeenCalled(); // Resetting the draft to defaults is a no-op.
    await userEvent.click(screen.getByRole('button', { name: 'Filter Labels', exact: true }));
    await userEvent.click(page.getByRole('menuitemcheckbox', { name: 'API', exact: true }));
    await userEvent.keyboard('{Escape}');
    expect(onChange).toHaveBeenCalledExactlyOnceWith([{ id: 'labels', value: ['config:blue'] }]);
  });
});
