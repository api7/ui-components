import { DataTable, type DataTableColumnDef } from './data-table';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';

const columns: DataTableColumnDef<{ name: string }>[] = [
  { id: 'actions', header: 'Actions', size: 100, cell: () => 'Edit' },
  { accessorKey: 'name', header: 'Name', size: 240 },
  { id: 'updated', header: 'Updated', size: 120, cell: () => 'Today' },
];

it.each([true, false])('renders pinned columns without a DOM when showHeader is %s', (showHeader) => {
  const html = renderToString(
    createElement(DataTable<{ name: string }>, {
      columns,
      data: [{ name: 'Beta' }],
      defaultColumnPinning: { start: [], end: ['updated', 'actions'] },
      showHeader,
      hidePagination: true,
    })
  );
  expect(html).toContain('inset-inline-end:100px');
  expect(html).toContain('inset-inline-end:0');
  expect(html.indexOf('data-column-id="name"')).toBeLessThan(html.indexOf('data-column-id="updated"'));
  expect(html.indexOf('data-column-id="updated"')).toBeLessThan(html.indexOf('data-column-id="actions"'));
  expect(html).toContain('scope="col"');
  expect(html).toContain('Name');
  expect(html).toContain('Updated');
  expect(html).toContain('Actions');
  expect(html).toContain('Beta');
});
