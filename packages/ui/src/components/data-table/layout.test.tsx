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

describe('DataTable repeated headers', () => {
  it('aligns separate groups with matching sizes and keeps hidden headers omitted in loading and empty states', async () => {
    const tables = (loading = false, items = data.slice(1)) => (
      <div style={{ width: 1000 }}>
        <DataTable columns={columns} data={data.slice(0, 1)} hidePagination />
        <DataTable columns={columns} data={items} showHeader={false} loading={loading} hidePagination />
      </div>
    );
    const screen = await render(tables());
    const [first, second] = screen.getByRole('table').elements();
    expect(first.querySelectorAll('thead')).toHaveLength(1);
    expect(second.querySelectorAll('thead')).toHaveLength(0);
    const headerCells = first.querySelectorAll('th');
    const bodyCells = second.querySelectorAll('tbody tr:first-child td');
    headerCells.forEach((cell, index) => {
      expect(bodyCells[index].getBoundingClientRect().width).toBeCloseTo(cell.getBoundingClientRect().width, 0);
      expect(bodyCells[index].getBoundingClientRect().left).toBeCloseTo(cell.getBoundingClientRect().left, 0);
    });
    await screen.rerender(tables(true));
    expect(second.querySelector('thead')).toBeNull();
    expect(second.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(16);
    await screen.rerender(tables(false, []));
    expect(second.querySelector('thead')).toBeNull();
    expect(second.querySelector('td')?.colSpan).toBe(4);
    await expect.element(screen.getByRole('cell', { name: 'No Data' })).toBeVisible();
  });
});
