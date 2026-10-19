import { createDataTableColumnHelper, DataTable, DataTableRowActions, type DataTableColumnDef } from './data-table';
import { ConfigProvider } from '@/config/config-provider';
import type { ColumnFiltersState, PaginationState, SortingState } from '@tanstack/react-table';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

interface Row {
  id: string;
  name: string;
  age: number;
}

const rows: Row[] = [
  { id: 'c', name: 'Carol', age: 40 },
  { id: 'a', name: 'Alice', age: 30 },
  { id: 'e', name: 'Eve', age: 35 },
  { id: 'b', name: 'Bob', age: 25 },
  { id: 'd', name: 'Dave', age: 22 },
];

const columns: DataTableColumnDef<Row>[] = [
  { id: 'name', accessorKey: 'name', header: 'Name', enableSorting: true },
  { id: 'age', accessorKey: 'age', header: 'Age', enableSorting: false },
  { id: 'actions', header: 'Actions', cell: () => 'edit' },
];

function required<T>(value: T | null | undefined): T {
  if (value == null) throw new Error('Expected element to exist');
  return value;
}

describe('DataTable', () => {
  it('renders columns and rows using getRowId', async () => {
    const screen = await render(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} />);
    await expect.element(screen.getByRole('columnheader', { name: 'Name' })).toBeVisible();
    await expect.element(screen.getByRole('columnheader', { name: 'Age' })).toBeVisible();
    await expect.element(screen.getByRole('columnheader', { name: 'Actions' })).toBeVisible();
    for (const row of rows) {
      await expect.element(screen.getByRole('cell', { name: row.name })).toBeVisible();
      await expect.element(screen.getByRole('cell', { name: String(row.age) })).toBeVisible();
    }
  });

  it('renders a column built with createDataTableColumnHelper', async () => {
    const helper = createDataTableColumnHelper<Row>();
    const helperColumns = [helper.accessor('name', { header: 'Name' })];
    const screen = await render(<DataTable columns={helperColumns} data={rows} />);
    await expect.element(screen.getByRole('columnheader', { name: 'Name' })).toBeVisible();
  });

  it('cycles a sortable column through ascending, descending and none with aria-sort, and has no button on a non-sortable column', async () => {
    const screen = await render(<DataTable columns={columns} data={rows} />);
    const nameHeader = screen.getByRole('columnheader', { name: 'Name' });
    const sortButton = screen.getByRole('button', { name: 'Name' });
    const ageHeader = screen.getByRole('columnheader', { name: 'Age' });

    expect(ageHeader.query()?.querySelector('button')).toBeNull();

    await userEvent.click(sortButton);
    await expect.element(nameHeader).toHaveAttribute('aria-sort', 'ascending');
    await expect.element(screen.getByRole('cell', { name: 'Alice' })).toBeVisible();
    const firstCellAsc = (await screen.getByRole('cell', { name: /^[A-Za-z]+$/ }).all())[0];
    expect(firstCellAsc.element().textContent).toBe('Alice');

    await userEvent.click(sortButton);
    await expect.element(nameHeader).toHaveAttribute('aria-sort', 'descending');
    const firstCellDesc = (await screen.getByRole('cell', { name: /^[A-Za-z]+$/ }).all())[0];
    expect(firstCellDesc.element().textContent).toBe('Eve');

    await userEvent.click(sortButton);
    await expect.element(nameHeader).not.toHaveAttribute('aria-sort');
    const firstCellNone = (await screen.getByRole('cell', { name: /^[A-Za-z]+$/ }).all())[0];
    expect(firstCellNone.element().textContent).toBe('Carol');
  });

  it('sorts strings with numbers naturally and dates chronologically', async () => {
    interface Route {
      id: string;
      name: string;
      updatedAt: Date;
    }
    const routes: Route[] = [
      { id: '1', name: 'route-10', updatedAt: new Date(2026, 0, 1) },
      { id: '2', name: 'route-2', updatedAt: new Date(2025, 5, 1) },
      { id: '3', name: 'route-1', updatedAt: new Date(2026, 8, 1) },
    ];
    const routeColumns: DataTableColumnDef<Route>[] = [
      { id: 'name', accessorKey: 'name', header: 'Name' },
      {
        id: 'updatedAt',
        accessorKey: 'updatedAt',
        header: 'Updated',
        cell: ({ getValue }) => getValue<Date>().getFullYear(),
      },
    ];
    const screen = await render(<DataTable columns={routeColumns} data={routes} getRowId={(row) => row.id} />);
    const firstCells = () =>
      [...screen.container.querySelectorAll('tbody tr')].map((row) => row.children[0]?.textContent);
    await userEvent.click(screen.getByRole('button', { name: 'Name', exact: true }));
    await expect.poll(firstCells).toEqual(['route-1', 'route-2', 'route-10']);
    await userEvent.click(screen.getByRole('button', { name: 'Updated', exact: true }));
    await expect.poll(firstCells).toEqual(['route-2', 'route-10', 'route-1']);
  });

  it('manualSorting only calls onSortingChange without reordering rows', async () => {
    const onSortingChange = vi.fn();
    const screen = await render(
      <DataTable columns={columns} data={rows} manualSorting onSortingChange={onSortingChange} />
    );
    const sortButton = screen.getByRole('button', { name: 'Name' });
    await userEvent.click(sortButton);
    expect(onSortingChange).toHaveBeenCalledWith([{ id: 'name', desc: false }]);
    const firstCell = (await screen.getByRole('cell', { name: /^[A-Za-z]+$/ }).all())[0];
    expect(firstCell.element().textContent).toBe('Carol');
  });

  it('sorts a numeric column ascending first with sortDescFirst disabled', async () => {
    const numericColumns: DataTableColumnDef<Row>[] = [
      { id: 'name', accessorKey: 'name', header: 'Name', enableSorting: true },
      { id: 'age', accessorKey: 'age', header: 'Age', enableSorting: true },
    ];
    const screen = await render(<DataTable columns={numericColumns} data={rows} />);
    await userEvent.click(screen.getByRole('button', { name: 'Age', exact: true }));
    const firstAgeCell = (await screen.getByRole('cell', { name: /^\d+$/ }).all())[0];
    expect(firstAgeCell.element().textContent).toBe('22');
  });

  it('leaves controlled sorting unchanged when the header is clicked', async () => {
    const sorting: SortingState = [{ id: 'name', desc: false }];
    const onSortingChange = vi.fn();
    const screen = await render(
      <DataTable columns={columns} data={rows} sorting={sorting} onSortingChange={onSortingChange} />
    );
    const nameHeader = screen.getByRole('columnheader', { name: 'Name' });
    await expect.element(nameHeader).toHaveAttribute('aria-sort', 'ascending');
    await userEvent.click(screen.getByRole('button', { name: 'Name' }));
    await expect.element(nameHeader).toHaveAttribute('aria-sort', 'ascending');
    expect(onSortingChange).toHaveBeenCalledTimes(1);
  });

  it('renders 4 x columns skeletons while loading and no empty text', async () => {
    const screen = await render(<DataTable columns={columns} data={[]} loading />);
    const skeletons = screen.container.querySelectorAll('[data-slot="skeleton"]');
    expect(skeletons.length).toBe(4 * columns.length);
    expect(screen.container.textContent).not.toContain('No Data');
  });

  it('shows the default empty state spanning all columns, and a custom empty node', async () => {
    const screen = await render(<DataTable columns={columns} data={[]} />);
    const emptyCell = screen.getByRole('cell', { name: 'No Data' });
    await expect.element(emptyCell).toBeVisible();
    expect(emptyCell.element().getAttribute('colspan')).toBe(String(columns.length));

    const customScreen = await render(<DataTable columns={columns} data={[]} empty="Nothing here" />);
    await expect.element(customScreen.getByRole('cell', { name: 'Nothing here' })).toBeVisible();
    expect(customScreen.container.textContent).not.toContain('No Data');
  });

  it('reveals row actions on row hover and on keyboard focus of the action button', async () => {
    const actionColumns: DataTableColumnDef<Row>[] = [
      ...columns.slice(0, 2),
      {
        id: 'actions',
        header: 'Actions',
        cell: () => (
          <DataTableRowActions>
            <button type="button">Edit</button>
          </DataTableRowActions>
        ),
      },
    ];
    const screen = await render(<DataTable columns={actionColumns} data={rows} />);
    const editButton = screen.getByRole('button', { name: 'Edit' }).first().element() as HTMLButtonElement;

    // Opacity is set on the actions container, not on the button inside it.
    const actions = required(editButton.closest('[data-slot="data-table-row-actions"]'));
    expect(getComputedStyle(actions).opacity).toBe('0');

    const firstRow = required(editButton.closest('tr'));
    await userEvent.hover(firstRow);
    await expect.poll(() => getComputedStyle(actions).opacity).toBe('1');
    await userEvent.unhover(firstRow);
    await expect.poll(() => getComputedStyle(actions).opacity).toBe('0');

    editButton.focus();
    await expect.poll(() => getComputedStyle(actions).opacity).toBe('1');
  });

  it('renders the toolbar above the table', async () => {
    const screen = await render(<DataTable columns={columns} data={rows} toolbar={<input placeholder="Search" />} />);
    const toolbar = screen.getByPlaceholder('Search').element();
    const table = required(screen.container.querySelector('[data-slot="table"]'));
    expect(toolbar.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

function makeRows(count: number): Row[] {
  return Array.from({ length: count }, (_, index) => ({ id: String(index), name: `Row ${index}`, age: index }));
}

describe('DataTable pagination', () => {
  it('paginates client-side with the default page size, showing the last partial page and disabling boundary buttons', async () => {
    const screen = await render(<DataTable columns={columns} data={makeRows(25)} />);
    await expect.element(screen.getByRole('cell', { name: 'Row 0' })).toBeVisible();
    expect(screen.container.textContent).toContain('1-10 of 25');
    await expect.element(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }));
    await expect.element(screen.getByRole('cell', { name: 'Row 24' })).toBeVisible();
    expect(screen.container.textContent).toContain('21-25 of 25');
    await expect.element(screen.getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
    await expect.element(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('changes page size, resets to page 1, and reports the new pagination', async () => {
    const onPaginationChange = vi.fn();
    const screen = await render(
      <DataTable columns={columns} data={makeRows(25)} onPaginationChange={onPaginationChange} />
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Rows per page' }));
    await expect.element(page.getByRole('listbox')).toBeVisible();
    await userEvent.click(page.getByRole('option', { name: '20 / page' }));
    await expect.element(screen.getByRole('cell', { name: 'Row 19' })).toBeVisible();
    expect(onPaginationChange).toHaveBeenCalledWith({ pageIndex: 0, pageSize: 20 });
  });

  it('renders manual pagination without slicing the given page, and corrects an out-of-range page when rowCount shrinks', async () => {
    const onPaginationChange = vi.fn();
    const pageRows = makeRows(10);
    const screen = await render(
      <DataTable
        columns={columns}
        data={pageRows}
        manualPagination
        rowCount={100}
        pagination={{ pageIndex: 4, pageSize: 10 }}
        onPaginationChange={onPaginationChange}
      />
    );
    for (const row of pageRows) {
      await expect.element(screen.getByRole('cell', { name: row.name })).toBeVisible();
    }
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPaginationChange).toHaveBeenCalledWith({ pageIndex: 5, pageSize: 10 });

    onPaginationChange.mockClear();
    await screen.rerender(
      <DataTable
        columns={columns}
        data={pageRows}
        manualPagination
        rowCount={20}
        pagination={{ pageIndex: 4, pageSize: 10 }}
        onPaginationChange={onPaginationChange}
      />
    );
    await expect.poll(() => onPaginationChange.mock.calls.at(-1)).toEqual([{ pageIndex: 1, pageSize: 10 }]);
    expect(onPaginationChange).toHaveBeenCalledTimes(1);
    // The parent has not applied the correction yet, so the bar shows the last page meanwhile.
    await expect.element(screen.getByText('11-20 of 20')).toBeVisible();
  });

  it('sizes the page-size select like the page buttons without truncating its value', async () => {
    const screen = await render(<DataTable columns={columns} data={makeRows(25)} />);
    const pageButton = screen.getByRole('button', { name: 'Page 1', exact: true }).element();
    const trigger = screen.getByRole('combobox', { name: 'Rows per page' }).element();
    expect(trigger.getBoundingClientRect().height).toBe(pageButton.getBoundingClientRect().height);
    const value = required(trigger.querySelector<HTMLElement>('[data-slot="select-value"]'));
    expect(value.textContent).toBe('10 / page');
    expect(value.scrollWidth).toBeLessThanOrEqual(value.clientWidth);
  });

  it('labels the pagination region and hides the ellipsis from assistive technology', async () => {
    const screen = await render(<DataTable columns={columns} data={makeRows(200)} />);
    await expect.element(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    const ellipsis = required(screen.container.querySelector('[data-slot="pagination-ellipsis"]'));
    expect(ellipsis.getAttribute('aria-hidden')).toBe('true');
  });

  it('localizes the pagination region label', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <DataTable columns={columns} data={makeRows(25)} />
      </ConfigProvider>
    );
    await expect.element(screen.getByRole('navigation', { name: '分页' })).toBeInTheDocument();
  });

  it('passes paginationLabel to the pagination navigation', async () => {
    const screen = await render(
      <DataTable columns={columns} data={makeRows(25)} paginationLabel="Routes pagination" />
    );
    await expect.element(screen.getByRole('navigation', { name: 'Routes pagination' })).toBeInTheDocument();
  });

  it('renders no pagination bar when rowCount and data are empty', async () => {
    const screen = await render(<DataTable columns={columns} data={[]} />);
    expect(screen.container.querySelector('[data-slot="pagination"]')).toBeNull();
  });

  it('localizes the range and page-size labels in zh-CN with grouped numbers', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <DataTable
          columns={columns}
          data={makeRows(10)}
          manualPagination
          rowCount={1000}
          pagination={{ pageIndex: 0, pageSize: 10 }}
          onPaginationChange={vi.fn()}
        />
      </ConfigProvider>
    );
    expect(screen.container.textContent).toContain('1-10，共 1,000 条');
    await expect.element(screen.getByRole('combobox', { name: '每页条数' })).toHaveTextContent('10 条/页');
  });

  it('renders every row when hidePagination is set, bypassing the pagination row model', async () => {
    const screen = await render(<DataTable columns={columns} data={makeRows(25)} hidePagination />);
    const cells = await screen.getByRole('cell', { name: /^Row \d+$/ }).all();
    expect(cells.length).toBe(25);
  });

  it('shows a pageSize outside pageSizeOptions in the page-size select', async () => {
    const screen = await render(
      <DataTable columns={columns} data={makeRows(25)} defaultPagination={{ pageIndex: 0, pageSize: 15 }} />
    );
    await expect.element(screen.getByRole('combobox', { name: 'Rows per page' })).toHaveTextContent('15 / page');
  });

  it('resets to page 0 exactly once when sorting changes in controlled pagination', async () => {
    const onPaginationChange = vi.fn();
    const screen = await render(
      <DataTable
        columns={columns}
        data={makeRows(25)}
        pagination={{ pageIndex: 1, pageSize: 10 }}
        onPaginationChange={onPaginationChange}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Name' }));
    expect(onPaginationChange).toHaveBeenCalledTimes(1);
    expect(onPaginationChange).toHaveBeenCalledWith({ pageIndex: 0, pageSize: 10 });
  });

  it('does not call onPaginationChange when sorting while already on the first page', async () => {
    const onPaginationChange = vi.fn();
    const screen = await render(
      <DataTable
        columns={columns}
        data={makeRows(25)}
        pagination={{ pageIndex: 0, pageSize: 10 }}
        onPaginationChange={onPaginationChange}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Name' }));
    await expect.element(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'ascending');
    expect(onPaginationChange).not.toHaveBeenCalled();
  });

  it('does not call onPaginationChange when the current page button is clicked', async () => {
    const onPaginationChange = vi.fn();
    const screen = await render(
      <DataTable columns={columns} data={makeRows(25)} onPaginationChange={onPaginationChange} />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Page 1', exact: true }));
    await userEvent.click(screen.getByRole('button', { name: 'Page 2', exact: true }));
    expect(onPaginationChange).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Page 2', exact: true }));
    expect(onPaginationChange).toHaveBeenCalledTimes(1);
  });

  it('never renders the empty state while client data shrinks below the current page', async () => {
    const emptyRenders = vi.fn();
    function EmptyProbe() {
      emptyRenders();
      return <span>Nothing</span>;
    }
    const table = (data: Row[]) => (
      <DataTable
        columns={columns}
        data={data}
        defaultPagination={{ pageIndex: 2, pageSize: 10 }}
        empty={<EmptyProbe />}
      />
    );
    const screen = await render(table(makeRows(25)));
    await expect.element(screen.getByText('21-25 of 25')).toBeVisible();
    await screen.rerender(table(makeRows(12)));
    await expect.element(screen.getByText('11-12 of 12')).toBeVisible();
    expect(screen.container.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(emptyRenders).not.toHaveBeenCalled();
  });

  it('does not call onPaginationChange when rerendering with a new but equal data array', async () => {
    const onPaginationChange = vi.fn();
    const screen = await render(
      <DataTable
        columns={columns}
        data={makeRows(25)}
        pagination={{ pageIndex: 0, pageSize: 10 }}
        onPaginationChange={onPaginationChange}
      />
    );
    await screen.rerender(
      <DataTable
        columns={columns}
        data={makeRows(25)}
        pagination={{ pageIndex: 0, pageSize: 10 }}
        onPaginationChange={onPaginationChange}
      />
    );
    expect(onPaginationChange).not.toHaveBeenCalled();
  });

  it('does not loop infinitely with unmemoized data and controlled pagination via useState', async () => {
    function Wrapper() {
      const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
      return (
        <DataTable
          columns={columns}
          data={makeRows(25).slice()}
          pagination={pagination}
          onPaginationChange={setPagination}
        />
      );
    }
    const screen = await render(<Wrapper />);
    await expect.element(screen.getByRole('cell', { name: 'Row 0' })).toBeVisible();
  });
});

describe('DataTable column filter', () => {
  const filterColumns: DataTableColumnDef<Row>[] = [
    {
      id: 'name',
      accessorKey: 'name',
      header: 'Name',
      enableSorting: false,
      filterFn: 'oneOf',
      meta: {
        filter: {
          label: 'Name',
          options: [
            { value: 'Alice', label: 'Alice', count: 1 },
            { value: 'Bob', label: 'Bob', count: 1 },
            { value: 'Eve', label: 'Eve' },
          ],
        },
      },
    },
    { id: 'age', accessorKey: 'age', header: 'Age', enableSorting: false },
  ];

  it('puts a filter button only in the header of a column that has a filter', async () => {
    const screen = await render(<DataTable columns={filterColumns} data={rows} getRowId={(row) => row.id} />);
    await expect.element(screen.getByRole('button', { name: 'Filter Name' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Filter Age' }).elements()).toHaveLength(0);
  });

  it('keeps the rows that have any of the chosen values, and every row again after Reset', async () => {
    const screen = await render(<DataTable columns={filterColumns} data={rows} getRowId={(row) => row.id} />);
    await userEvent.click(screen.getByRole('button', { name: 'Filter Name' }));
    await userEvent.click(screen.getByRole('menuitemcheckbox', { name: /Alice/ }));
    await userEvent.click(screen.getByRole('menuitemcheckbox', { name: /Bob/ }));
    await expect.element(screen.getByRole('button', { name: 'Filter Name, 2 selected' })).toBeVisible();
    expect(screen.getByRole('row').elements()).toHaveLength(3);
    await expect.element(screen.getByText('Carol')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Reset' }));
    expect(screen.getByRole('row').elements()).toHaveLength(6);
  });

  describe('with a default value', () => {
    const withDefault: DataTableColumnDef<Row>[] = [
      {
        ...filterColumns[0],
        meta: { filter: { ...filterColumns[0].meta!.filter!, defaultValue: ['Alice', 'Bob', 'Eve'] } },
      } as DataTableColumnDef<Row>,
      filterColumns[1],
    ];

    it('has every default value checked and every row shown before anything is chosen', async () => {
      const screen = await render(<DataTable columns={withDefault} data={rows} getRowId={(row) => row.id} />);
      await userEvent.click(screen.getByRole('button', { name: 'Filter Name' }));
      for (const name of ['Alice', 'Bob', 'Eve'])
        await expect.element(screen.getByRole('menuitemcheckbox', { name: new RegExp(name) })).toBeChecked();
      await expect.element(screen.getByRole('button', { name: 'Filter Name' })).toBeVisible();
    });

    it('filters when a value is unchecked', async () => {
      const onColumnFiltersChange = vi.fn();
      const screen = await render(
        <DataTable
          columns={withDefault}
          data={rows}
          getRowId={(row) => row.id}
          manualFiltering
          columnFilters={[]}
          onColumnFiltersChange={onColumnFiltersChange}
        />
      );
      await userEvent.click(screen.getByRole('button', { name: 'Filter Name' }));
      await userEvent.click(screen.getByRole('menuitemcheckbox', { name: /Eve/ }));
      expect(onColumnFiltersChange).toHaveBeenLastCalledWith([{ id: 'name', value: ['Alice', 'Bob'] }]);
    });

    it('never lets the last checked value be unchecked', async () => {
      const screen = await render(
        <DataTable
          columns={withDefault}
          data={rows}
          getRowId={(row) => row.id}
          columnFilters={[{ id: 'name', value: ['Bob'] }]}
          onColumnFiltersChange={() => undefined}
        />
      );
      await userEvent.click(screen.getByRole('button', { name: 'Filter Name, 1 selected' }));
      await expect
        .element(screen.getByRole('menuitemcheckbox', { name: /Bob/ }))
        .toHaveAttribute('aria-disabled', 'true');
    });

    it('checks the default values again on Reset', async () => {
      const screen = await render(<DataTable columns={withDefault} data={rows} getRowId={(row) => row.id} />);
      await userEvent.click(screen.getByRole('button', { name: 'Filter Name' }));
      await userEvent.click(screen.getByRole('menuitemcheckbox', { name: /Eve/ }));
      expect(screen.getByRole('row').elements()).toHaveLength(3);
      await userEvent.click(screen.getByRole('menuitem', { name: 'Reset' }));
      expect(screen.getByRole('row').elements()).toHaveLength(6);
    });
  });

  it('counts only the rows that match for the pages of a table that filters itself', async () => {
    const screen = await render(
      <DataTable
        columns={filterColumns}
        data={rows}
        getRowId={(row) => row.id}
        defaultPagination={{ pageIndex: 0, pageSize: 2 }}
      />
    );
    await expect.element(screen.getByRole('button', { name: 'Page 3' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Filter Name' }));
    await userEvent.click(screen.getByRole('menuitemcheckbox', { name: /Alice/ }));
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('row').elements()).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Page 2' }).elements()).toHaveLength(0);
    await expect.element(screen.getByText('1-1 of 1')).toBeVisible();
  });

  it('shows the count of an option', async () => {
    const screen = await render(<DataTable columns={filterColumns} data={rows} getRowId={(row) => row.id} />);
    await userEvent.click(screen.getByRole('button', { name: 'Filter Name' }));
    await expect.element(screen.getByRole('menuitemcheckbox', { name: 'Alice 1' })).toBeVisible();
  });

  it('with manualFiltering only reports the filters, and shows the page it is given', async () => {
    const onColumnFiltersChange = vi.fn();
    const screen = await render(
      <DataTable
        columns={filterColumns}
        data={rows}
        getRowId={(row) => row.id}
        manualFiltering
        columnFilters={[]}
        onColumnFiltersChange={onColumnFiltersChange}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Filter Name' }));
    await userEvent.click(screen.getByRole('menuitemcheckbox', { name: /Eve/ }));
    expect(onColumnFiltersChange).toHaveBeenCalledWith([{ id: 'name', value: ['Eve'] }]);
    expect(screen.getByRole('row').elements()).toHaveLength(6);
  });

  it('shows the first page again when the filters change', async () => {
    const onPaginationChange = vi.fn();
    const screen = await render(
      <DataTable
        columns={filterColumns}
        data={rows}
        getRowId={(row) => row.id}
        manualPagination
        manualFiltering
        rowCount={50}
        pagination={{ pageIndex: 2, pageSize: 5 }}
        onPaginationChange={onPaginationChange}
        columnFilters={[]}
        onColumnFiltersChange={() => undefined}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Filter Name' }));
    await userEvent.click(screen.getByRole('menuitemcheckbox', { name: /Eve/ }));
    expect(onPaginationChange).toHaveBeenCalledWith({ pageIndex: 0, pageSize: 5 });
  });

  it('is controlled by the filters it is given', async () => {
    const screen = await render(
      <DataTable
        columns={filterColumns}
        data={rows}
        getRowId={(row) => row.id}
        columnFilters={[{ id: 'name', value: ['Eve'] } as ColumnFiltersState[number]]}
        onColumnFiltersChange={() => undefined}
      />
    );
    await expect.element(screen.getByRole('button', { name: 'Filter Name, 1 selected' })).toBeVisible();
    expect(screen.getByRole('row').elements()).toHaveLength(2);
  });

  it('localizes the filter in zh-CN', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <DataTable columns={filterColumns} data={rows} getRowId={(row) => row.id} />
      </ConfigProvider>
    );
    await expect.element(screen.getByRole('button', { name: '筛选Name' })).toBeVisible();
  });
});
