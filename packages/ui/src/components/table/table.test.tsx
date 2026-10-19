import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from './table';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

function SampleTable() {
  return (
    <Table>
      <TableCaption>Routes</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Upstream</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>route-a</TableCell>
          <TableCell>upstream-a</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

describe('Table', () => {
  it('exposes table semantics through ARIA roles', async () => {
    const screen = await render(<SampleTable />);
    await expect.element(screen.getByRole('table')).toBeVisible();
    await expect.element(screen.getByRole('columnheader', { name: 'Name' })).toBeVisible();
    await expect.element(screen.getByRole('columnheader', { name: 'Upstream' })).toBeVisible();
    await expect.element(screen.getByRole('cell', { name: 'route-a' })).toBeVisible();
  });

  it('styles the header cell per the shared visual spec', async () => {
    const screen = await render(<SampleTable />);
    const head = screen.getByRole('columnheader', { name: 'Name' }).element() as HTMLElement;
    const style = getComputedStyle(head);
    expect(style.fontSize).toBe('12px');
    expect(style.fontWeight).toBe('500');
    expect(style.backgroundColor).toBe('rgb(245, 246, 250)');
  });

  it('styles the body cell per the shared visual spec', async () => {
    const screen = await render(<SampleTable />);
    const cell = screen.getByRole('cell', { name: 'route-a' }).element() as HTMLElement;
    expect(getComputedStyle(cell).padding).toBe('16px');
  });

  it('styles the row bottom border per the shared visual spec', async () => {
    const screen = await render(<SampleTable />);
    const cell = screen.getByRole('cell', { name: 'route-a' }).element() as HTMLElement;
    const row = cell.closest('tr') as HTMLElement;
    expect(getComputedStyle(row).borderBottomColor).toBe('rgb(240, 240, 240)');
  });
});
