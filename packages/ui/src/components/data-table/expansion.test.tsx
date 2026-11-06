import { DataTable, type DataTableColumnDef, type DataTableProps } from './data-table';
import { ConfigProvider } from '@/config/config-provider';
import type { ExpandedState } from '@tanstack/react-table';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

const data = [
  { id: 'b', name: 'Beta', resources: ['Route B'] },
  { id: 'a', name: 'Alpha', resources: ['Route A', 'Route C'] },
  { id: 'c', name: 'Gamma', resources: [] },
];
type Item = (typeof data)[number];
const columns: DataTableColumnDef<Item>[] = [
  { accessorKey: 'name', header: 'Name' },
  { id: 'actions', header: 'Actions', cell: () => <button type="button">Edit</button> },
];
const props: DataTableProps<Item> = {
  columns,
  data,
  getRowId: (row) => row.id,
  getRowCanExpand: (row) => row.resources.length > 0,
  renderExpandedRow: (row) => <input aria-label={`${row.name} details`} defaultValue={row.resources.join(', ')} />,
  hidePagination: true,
};

describe('DataTable expansion', () => {
  it('expands independently with keyboard support, keeps detail state, and omits empty controls', async () => {
    const renderDetails = vi.fn(props.renderExpandedRow!);
    const screen = await render(<DataTable {...props} renderExpandedRow={renderDetails} />);
    expect(renderDetails).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Expand row' }).elements()).toHaveLength(2);
    await userEvent.click(screen.getByRole('cell', { name: 'Beta', exact: true }));
    expect(renderDetails).not.toHaveBeenCalled();
    const first = screen.getByRole('button', { name: 'Expand row' }).first();
    first.element().focus();
    await userEvent.keyboard('{Enter}');
    const collapse = screen.getByRole('button', { name: 'Collapse row' });
    await expect.element(collapse).toHaveAttribute('aria-expanded', 'true');
    const detailRow = screen.getByRole('textbox', { name: 'Beta details' }).element().closest('tr')!;
    expect(collapse.element().getAttribute('aria-controls')).toBe(detailRow.id);
    expect(detailRow.querySelector('td')?.colSpan).toBe(3);
    await userEvent.fill(screen.getByRole('textbox', { name: 'Beta details' }), 'Edited details');
    await userEvent.click(screen.getByRole('button', { name: 'Expand row' }));
    expect(screen.getByRole('button', { name: 'Collapse row' }).elements()).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Collapse row' }).first());
    await expect.element(screen.getByRole('textbox', { name: 'Beta details' })).not.toBeInTheDocument();
    const expand = screen.getByRole('button', { name: 'Expand row' });
    expand.element().focus();
    await userEvent.keyboard(' ');
    await expect.element(screen.getByRole('textbox', { name: 'Beta details' })).toHaveValue('Edited details');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Collapse row' }).first().element());
  });

  it('reports controlled changes and accepts updates from the owner', async () => {
    const onExpandedChange = vi.fn();
    const screen = await render(<DataTable {...props} expanded={{}} onExpandedChange={onExpandedChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Expand row' }).first());
    expect(onExpandedChange).toHaveBeenLastCalledWith({ b: true });
    expect(screen.getByRole('button', { name: 'Collapse row' }).elements()).toHaveLength(0);
    await screen.rerender(<DataTable {...props} expanded={{ b: true }} onExpandedChange={onExpandedChange} />);
    await expect.element(screen.getByRole('textbox', { name: 'Beta details' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Collapse row' }));
    expect(onExpandedChange).toHaveBeenLastCalledWith({});
    await expect.element(screen.getByRole('textbox', { name: 'Beta details' })).toBeVisible();
  });

  it('preserves expanded identities through sorting, filtering, paging and refreshed data', async () => {
    const filterColumns: DataTableColumnDef<Item>[] = [{ accessorKey: 'name', header: 'Name', filterFn: 'oneOf' }];
    const initial = {
      ...props,
      columns: filterColumns,
      hidePagination: false,
      defaultPagination: { pageIndex: 0, pageSize: 1 },
    };
    const screen = await render(<DataTable {...initial} defaultExpanded={{ b: true }} />);
    await expect.element(screen.getByRole('textbox', { name: 'Beta details' })).toBeVisible();
    await expect.element(screen.getByText('1-1 of 3')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Name', exact: true }));
    await expect.element(screen.getByRole('cell', { name: 'Alpha' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    await expect.element(screen.getByRole('textbox', { name: 'Beta details' })).toBeVisible();
    await screen.rerender(<DataTable {...initial} data={data.map((row) => ({ ...row }))} />);
    await expect.element(screen.getByRole('textbox', { name: 'Beta details' })).toBeVisible();
    await screen.rerender(<DataTable {...initial} columnFilters={[{ id: 'name', value: ['Alpha'] }]} />);
    await expect.element(screen.getByRole('textbox', { name: 'Beta details' })).not.toBeInTheDocument();
    await screen.rerender(<DataTable {...initial} columnFilters={[]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    await expect.element(screen.getByRole('textbox', { name: 'Beta details' })).toBeVisible();
  });

  it('supports controlled all expanded state, rechecks eligibility and localizes controls', async () => {
    function Example({ items = data }: { items?: Item[] }) {
      const [expanded, setExpanded] = useState<ExpandedState>(true);
      return (
        <ConfigProvider locale="zh-CN">
          <DataTable {...props} data={items} expanded={expanded} onExpandedChange={setExpanded} />
        </ConfigProvider>
      );
    }
    const screen = await render(<Example />);
    expect(screen.getByRole('button', { name: '收起行' }).elements()).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: '收起行' }).first());
    await expect.element(screen.getByRole('textbox', { name: 'Alpha details' })).toBeVisible();
    await userEvent.fill(screen.getByRole('textbox', { name: 'Alpha details' }), 'Edited details');
    await expect.element(screen.getByRole('button', { name: '展开行' })).toHaveAttribute('aria-expanded', 'false');
    await screen.rerender(<Example items={data.map((row) => ({ ...row, resources: [] }))} />);
    expect(screen.getByRole('textbox').elements()).toHaveLength(0);
    expect(screen.getByRole('button', { name: /展开行|收起行/ }).elements()).toHaveLength(0);
    await screen.rerender(<Example />);
    await expect.element(screen.getByRole('textbox', { name: 'Alpha details' })).toHaveValue('Route A, Route C');
    await expect.element(screen.getByRole('button', { name: '展开行' })).toHaveAttribute('aria-expanded', 'false');
  });

  it.each([true, { a: true, b: true }] as const)(
    'retains uncontrolled expansion through eligibility changes with defaultExpanded %j',
    async (defaultExpanded) => {
      const initial = { ...props, defaultExpanded };
      const screen = await render(<DataTable {...initial} />);
      expect(screen.getByRole('button', { name: 'Collapse row' }).elements()).toHaveLength(2);
      await userEvent.click(screen.getByRole('button', { name: 'Collapse row' }).first());
      await expect
        .element(screen.getByRole('button', { name: 'Expand row' }))
        .toHaveAttribute('aria-expanded', 'false');
      await screen.rerender(<DataTable {...initial} data={data.map((row) => ({ ...row, resources: [] }))} />);
      expect(screen.getByRole('button', { name: /Expand row|Collapse row/ }).elements()).toHaveLength(0);
      await screen.rerender(<DataTable {...initial} />);
      await expect
        .element(screen.getByRole('button', { name: 'Expand row' }))
        .toHaveAttribute('aria-expanded', 'false');
      await expect.element(screen.getByRole('textbox', { name: 'Beta details' })).not.toBeInTheDocument();
      await expect.element(screen.getByRole('textbox', { name: 'Alpha details' })).toBeVisible();
      await userEvent.click(screen.getByRole('button', { name: 'Expand row' }));
      await expect.element(screen.getByRole('textbox', { name: 'Beta details' })).toBeVisible();
    }
  );

  it.each([true, false])(
    'keeps grouped headers, skeletons and empty rows aligned when showHeader is %s',
    async (showHeader) => {
      const grouped = [{ header: 'Group', columns }];
      const screen = await render(
        <DataTable {...props} columns={grouped} showHeader={showHeader} defaultExpanded={{ a: true }} />
      );
      const header = screen.getByRole('columnheader', { name: 'Row details' });
      expect(header.element().getAttribute('rowspan')).toBe('2');
      expect(screen.container.querySelector('[data-expanded-row] td')?.getAttribute('colspan')).toBe('3');
      await screen.rerender(<DataTable {...props} columns={grouped} showHeader={showHeader} loading />);
      for (const row of screen.container.querySelectorAll('tbody tr')) expect(row.children.length).toBe(3);
      expect(screen.getByRole('button', { name: 'Expand row' }).elements()).toHaveLength(0);
      await screen.rerender(<DataTable {...props} columns={grouped} showHeader={showHeader} data={[]} />);
      expect(screen.getByRole('cell', { name: 'No Data' }).element().getAttribute('colspan')).toBe('3');
    }
  );

  it.each(['ltr', 'rtl'] as const)(
    'keeps expansion width, pinned offsets and detail hover color in %s',
    async (direction) => {
      const sizedColumns = columns.map((column, index) => ({ ...column, size: index === 0 ? 100 : 200 }));
      const screen = await render(
        <div dir={direction} style={{ width: 600 }}>
          <DataTable
            {...props}
            columns={sizedColumns}
            defaultExpanded={{ b: true }}
            columnPinning={{ start: ['name'], end: ['actions'] }}
          />
        </div>
      );
      const control = screen.getByRole('button', { name: 'Collapse row' }).element().closest('td')!;
      await expect.poll(() => control.getBoundingClientRect().width).toBeCloseTo(48, 0);
      const name = screen.getByRole('cell', { name: 'Beta', exact: true }).element();
      await expect.poll(() => getComputedStyle(name).insetInlineStart).toBe('48px');
      expect(name.getBoundingClientRect().width).toBeCloseTo(184, 0);
      const detail = screen.container.querySelector<HTMLTableCellElement>('[data-expanded-row] td')!;
      const background = getComputedStyle(detail).backgroundColor;
      await userEvent.hover(detail);
      expect(getComputedStyle(detail).backgroundColor).toBe(background);
      expect(getComputedStyle(detail.parentElement!).backgroundColor).toBe('rgba(0, 0, 0, 0)');
      expect(detail.getBoundingClientRect().width).toBeCloseTo(600, 0);
      expect(getComputedStyle(detail).padding).toBe('16px');
      expect(parseFloat(getComputedStyle(detail).lineHeight)).toBeCloseTo(22, 1);
      const container = screen.container.firstElementChild as HTMLElement;
      for (const [width, nameWidth] of [
        [348, 100],
        [720, 224],
      ]) {
        container.style.width = `${width}px`;
        await expect.poll(() => detail.getBoundingClientRect().width).toBeCloseTo(width, 0);
        await expect.poll(() => control.getBoundingClientRect().width).toBeCloseTo(48, 0);
        await expect.poll(() => name.getBoundingClientRect().width).toBeCloseTo(nameWidth, 0);
        await expect.poll(() => getComputedStyle(name).insetInlineStart).toBe('48px');
      }
    }
  );

  it('uses distinct details IDs when several tables contain the same row IDs', async () => {
    const screen = await render(
      <>
        <DataTable {...props} defaultExpanded={{ b: true }} />
        <DataTable {...props} defaultExpanded={{ b: true }} />
      </>
    );
    const controls = screen
      .getByRole('button', { name: 'Collapse row' })
      .elements()
      .map((button) => button.getAttribute('aria-controls'));
    expect(new Set(controls).size).toBe(2);
    for (const id of controls) expect(document.getElementById(id!)).not.toBeNull();
  });

  it.each(['ltr', 'rtl'] as const)(
    'keeps pinned controls and details visible during horizontal scrolling in %s',
    async (direction) => {
      const wideColumns: DataTableColumnDef<Item>[] = [
        { accessorKey: 'name', header: 'Name', size: 140 },
        { id: 'description', header: 'Description', size: 400, cell: () => 'Long description' },
        { id: 'actions', header: 'Actions', size: 100, cell: () => 'Edit' },
      ];
      const screen = await render(
        <div dir={direction} style={{ width: 420 }}>
          <DataTable
            {...props}
            columns={wideColumns}
            defaultExpanded={{ b: true }}
            columnPinning={{ start: ['name'], end: ['actions'] }}
          />
        </div>
      );
      const scroll = screen.container.querySelector<HTMLElement>('[data-slot="table-container"]')!;
      const control = screen.getByRole('button', { name: 'Collapse row' }).element();
      const detail = screen.getByRole('textbox', { name: 'Beta details' }).element();
      const wrapper = detail.parentElement!;
      const cell = detail.closest('td')!;
      await expect.poll(() => wrapper.getBoundingClientRect().width).toBe(420);
      expect(getComputedStyle(cell).padding).toBe('16px');
      expect(getComputedStyle(wrapper).padding).toBe('16px');
      await expect.poll(() => wrapper.getBoundingClientRect().left).toBeCloseTo(scroll.getBoundingClientRect().left, 0);
      await expect
        .poll(() => wrapper.getBoundingClientRect().right)
        .toBeCloseTo(scroll.getBoundingClientRect().right, 0);
      const controlX = control.getBoundingClientRect().x;
      const detailX = detail.getBoundingClientRect().x;
      scroll.scrollLeft = direction === 'ltr' ? scroll.scrollWidth : -scroll.scrollWidth;
      await expect.poll(() => Math.abs(scroll.scrollLeft)).toBeGreaterThan(200);
      await expect.poll(() => control.getBoundingClientRect().x).toBeCloseTo(controlX, 0);
      await expect.poll(() => detail.getBoundingClientRect().x).toBeCloseTo(detailX, 0);
      expect(wrapper.getBoundingClientRect().left).toBeCloseTo(scroll.getBoundingClientRect().left, 0);
      expect(wrapper.getBoundingClientRect().right).toBeCloseTo(scroll.getBoundingClientRect().right, 0);
    }
  );
});
