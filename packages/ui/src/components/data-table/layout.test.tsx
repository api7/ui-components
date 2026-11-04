import { DataTable, type DataTableColumnDef } from './data-table';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

interface Item {
  id: string;
  name: string;
  labels: string;
}
const data: Item[] = [
  { id: 'b', name: 'Beta', labels: 'config:blue' },
  { id: 'a', name: 'Alpha', labels: 'managed-by:api' },
];
const columns: DataTableColumnDef<Item>[] = [
  { accessorKey: 'name', header: 'Name', size: 240 },
  { accessorKey: 'labels', header: 'Labels', size: 400 },
  { id: 'updated', header: 'Updated', size: 120, cell: () => 'Today' },
  { id: 'actions', header: 'Actions', size: 100, cell: () => <button>Edit</button> },
];
const pinning = { start: [], end: ['updated', 'actions'] };
function required<T>(element: T | null | undefined): T {
  if (element == null) throw new Error('Missing element');
  return element;
}

describe('DataTable pinned columns', () => {
  it('scrolls nested group headers while pinned leaf headers stay aligned with their cells', async () => {
    const groupedColumns: DataTableColumnDef<Item>[] = [
      {
        header: 'Record',
        columns: [
          {
            header: 'Identity',
            columns: [
              { accessorKey: 'name', header: 'Name', size: 80 },
              { accessorKey: 'id', header: 'ID', size: 100 },
            ],
          },
          columns[1],
          {
            header: 'Operations',
            columns: [
              { ...columns[2], size: 100 },
              { ...columns[3], size: 80 },
            ],
          },
        ],
      },
    ];
    const table = (pinGroups = false) => (
      <div style={{ width: 480 }}>
        <DataTable
          columns={groupedColumns}
          data={data}
          columnPinning={
            pinGroups ? { start: ['name', 'id'], end: ['updated', 'actions'] } : { start: ['name'], end: ['actions'] }
          }
          hidePagination
        />
      </div>
    );
    const screen = await render(table());
    const container = required(screen.container.querySelector<HTMLElement>('[data-slot="table-container"]'));
    for (const pinGroups of [false, true]) {
      await screen.rerender(table(pinGroups));
      container.scrollLeft = 0;
      const groups = ['Record', 'Identity', 'Operations'].map((name) =>
        screen.getByRole('columnheader', { name }).element()
      );
      const initialLeft = groups.map((header) => header.getBoundingClientRect().left);
      for (const header of groups) {
        expect(getComputedStyle(header).position).toBe('static');
        expect(getComputedStyle(header, '::after').content).toBe('none');
      }
      container.scrollLeft = 140;
      await expect.poll(() => groups[0].getBoundingClientRect().left).toBeCloseTo(initialLeft[0] - 140, 0);
      groups.forEach((header, index) => {
        expect(header.getBoundingClientRect().left).toBeCloseTo(initialLeft[index] - 140, 0);
      });
      const name = screen.getByRole('columnheader', { name: 'Name' }).element();
      const actions = screen.getByRole('columnheader', { name: 'Actions' }).element();
      expect(name.getBoundingClientRect().left).toBeCloseTo(container.getBoundingClientRect().left, 0);
      expect(actions.getBoundingClientRect().right).toBeCloseTo(container.getBoundingClientRect().right, 0);
      for (const [headerName, cellName] of pinGroups
        ? [
            ['Name', 'Beta'],
            ['ID', 'b'],
            ['Updated', 'Today'],
            ['Actions', 'Edit'],
          ]
        : [
            ['Name', 'Beta'],
            ['Actions', 'Edit'],
          ]) {
        const header = screen.getByRole('columnheader', { name: headerName, exact: true }).element();
        const cell = screen.getByRole('cell', { name: cellName, exact: true }).first().element();
        expect(getComputedStyle(header).position).toBe('sticky');
        expect(header.getBoundingClientRect().left).toBeCloseTo(cell.getBoundingClientRect().left, 0);
        expect(header.getBoundingClientRect().width).toBeCloseTo(cell.getBoundingClientRect().width, 0);
      }
    }
  });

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
    expect(screen.container.querySelector('thead')).toHaveClass('sr-only');
    expect(screen.getByRole('columnheader').elements()).toHaveLength(4);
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

describe('DataTable repeated headers', () => {
  it('preserves accessible column names without rendering hidden custom, sorting or filter controls', async () => {
    const customHeader = vi.fn(() => <button>Manage labels</button>);
    const customFallback = vi.fn(() => <a href="#actions">Manage actions</a>);
    const accessibleColumns: DataTableColumnDef<Item>[] = [
      {
        accessorKey: 'name',
        header: 'Name',
        enableSorting: true,
        meta: { filter: { label: 'Name', options: [{ label: 'Beta', value: 'Beta' }] } },
      },
      { accessorKey: 'labels', header: customHeader, enableSorting: false, meta: { accessibleLabel: 'Labels' } },
      { id: 'actions', header: customFallback, cell: () => <button>Edit</button> },
    ];
    const table = (showHeader: boolean) => (
      <>
        <button>Before table</button>
        <DataTable
          columns={accessibleColumns}
          data={data.slice(0, 1)}
          showHeader={showHeader}
          sorting={[{ id: 'name', desc: true }]}
          hidePagination
        />
        <button>After table</button>
      </>
    );
    const screen = await render(table(false));
    expect(
      screen
        .getByRole('columnheader')
        .elements()
        .map((header) => header.textContent)
    ).toEqual(['Name', 'Labels', 'actions']);
    await expect.element(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'descending');
    expect(customHeader).not.toHaveBeenCalled();
    expect(customFallback).not.toHaveBeenCalled();
    const header = required(screen.container.querySelector('thead'));
    expect(header.querySelector('button, a, input, [tabindex]')).toBeNull();
    expect(header.getBoundingClientRect().height).toBeLessThanOrEqual(1);
    await userEvent.click(screen.getByRole('button', { name: 'Before table' }));
    await userEvent.tab();
    await expect.element(screen.getByRole('button', { name: 'Edit', exact: true })).toHaveFocus();
    await userEvent.tab();
    await expect.element(screen.getByRole('button', { name: 'After table' })).toHaveFocus();
    await screen.rerender(table(true));
    await expect.element(screen.getByRole('button', { name: 'Manage labels' })).toBeVisible();
    await expect.element(screen.getByRole('link', { name: 'Manage actions' })).toBeVisible();
    await expect.element(screen.getByRole('button', { name: 'Filter Name' })).toBeVisible();
  });

  it('aligns separate groups and preserves visually hidden column names in loading and empty states', async () => {
    const tables = (loading = false, items = data.slice(1)) => (
      <div style={{ width: 1000 }}>
        <DataTable columns={columns} data={data.slice(0, 1)} hidePagination />
        <DataTable columns={columns} data={items} showHeader={false} loading={loading} hidePagination />
      </div>
    );
    const screen = await render(tables());
    const [first, second] = screen.getByRole('table').elements();
    expect(first.querySelectorAll('thead')).toHaveLength(1);
    const assertHiddenHeader = () => {
      const header = required(second.querySelector('thead'));
      expect(header).toHaveClass('sr-only');
      expect(header.getBoundingClientRect().height).toBeLessThanOrEqual(1);
      expect(header.querySelector('button')).toBeNull();
      expect(
        screen
          .getByRole('table')
          .nth(1)
          .getByRole('columnheader')
          .elements()
          .map((cell) => cell.textContent)
      ).toEqual(['Name', 'Labels', 'Updated', 'Actions']);
      expect(required(second.querySelector('tbody')).getBoundingClientRect().top).toBeCloseTo(
        second.getBoundingClientRect().top,
        0
      );
    };
    assertHiddenHeader();
    const headerCells = first.querySelectorAll('th');
    const bodyCells = second.querySelectorAll('tbody tr:first-child td');
    headerCells.forEach((cell, index) => {
      expect(bodyCells[index].getBoundingClientRect().width).toBeCloseTo(cell.getBoundingClientRect().width, 0);
      expect(bodyCells[index].getBoundingClientRect().left).toBeCloseTo(cell.getBoundingClientRect().left, 0);
    });
    await screen.rerender(tables(true));
    assertHiddenHeader();
    expect(second.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(16);
    await screen.rerender(tables(false, []));
    assertHiddenHeader();
    expect(second.querySelector('td')?.colSpan).toBe(4);
    await expect.element(screen.getByRole('cell', { name: 'No Data' })).toBeVisible();
  });
});
