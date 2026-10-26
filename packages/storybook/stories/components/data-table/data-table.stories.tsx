import { Button, Input } from '@api7/ui-components';
import {
  DataTable,
  DataTableRowActions,
  type DataTableColumnDef,
  type DataTableProps,
} from '@api7/ui-components/data-table';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { PaginationState, SortingState } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';

interface RouteRow {
  id: string;
  name: string;
  methods: string[];
  upstream: string;
  updatedAt: string;
}

const METHOD_SETS = [['GET'], ['GET', 'POST'], ['POST'], ['PUT', 'DELETE'], ['GET', 'PUT']];

/** Descending by name so an ascending sort click visibly reorders the first row. */
function makeRoutes(count: number): RouteRow[] {
  return Array.from({ length: count }, (_, index) => {
    const n = count - index;
    return {
      id: String(n),
      name: `route-${String(n).padStart(2, '0')}`,
      methods: METHOD_SETS[n % METHOD_SETS.length],
      upstream: `upstream-${(n % 5) + 1}`,
      updatedAt: `2026-09-${String((n % 27) + 1).padStart(2, '0')}`,
    };
  });
}

const routes = makeRoutes(25);
const manyRoutes = makeRoutes(1000);

const routeColumns: DataTableColumnDef<RouteRow>[] = [
  { id: 'name', accessorKey: 'name', header: 'Name', enableSorting: true },
  {
    id: 'methods',
    accessorKey: 'methods',
    header: 'Methods',
    cell: ({ row }) => row.original.methods.join(', '),
  },
  { id: 'upstream', accessorKey: 'upstream', header: 'Upstream' },
  { id: 'updatedAt', accessorKey: 'updatedAt', header: 'Updated At', enableSorting: true },
  {
    id: 'actions',
    header: 'Actions',
    cell: () => (
      <DataTableRowActions className="flex justify-end gap-1">
        <Button variant="ghost" size="sm">
          Edit
        </Button>
        <Button variant="ghost" size="sm">
          Delete
        </Button>
      </DataTableRowActions>
    ),
  },
];

type PlaygroundArgs = DataTableProps<RouteRow>;

const meta = {
  title: 'DataTable',
  component: DataTable,
  render: ({ empty, ...args }) => (
    <DataTable
      {...args}
      getRowId={(row) => row.id}
      empty={empty || undefined}
      toolbar={
        <>
          <div className="w-[320px]">
            <Input placeholder="Search routes" aria-label="Search routes" />
          </div>
          <Button>Create Route</Button>
        </>
      }
    />
  ),
  args: {
    columns: routeColumns,
    data: routes,
    loading: false,
    hidePagination: false,
    empty: '',
    onSortingChange: fn(),
    onPaginationChange: fn(),
  },
  argTypes: {
    columns: { control: false, description: 'TanStack Table column definitions; set `enableSorting` per column.' },
    data: { control: false, description: 'Rows to render; paginated on the client unless `manualPagination` is set.' },
    loading: { control: 'boolean', description: 'Shows skeleton rows instead of data.' },
    hidePagination: { control: 'boolean', description: 'Hides the pagination footer.' },
    empty: { control: 'text', description: 'Replaces the default "No Data" message when there are no rows.' },
    onSortingChange: { control: false, description: 'Called with the next sorting state when a header is clicked.' },
    onPaginationChange: {
      control: false,
      description: 'Called with the next pagination state on page or page-size change.',
    },
  },
} satisfies Meta<PlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function LabeledExample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="w-[520px]">
      <p className="mb-2 text-sm font-medium text-foreground">{label}</p>
      {children}
    </div>
  );
}

export const Variants: Story = {
  parameters: {
    controls: { disable: true },
  },
  render: () => (
    <div className="flex flex-wrap gap-8 p-8">
      <LabeledExample label="Loading">
        <DataTable columns={routeColumns} data={[]} loading />
      </LabeledExample>
      <LabeledExample label="Empty (default)">
        <DataTable columns={routeColumns} data={[]} />
      </LabeledExample>
      <LabeledExample label="Empty (custom message)">
        <DataTable columns={routeColumns} data={[]} empty="No routes match your search." />
      </LabeledExample>
      <LabeledExample label="No pagination">
        <DataTable columns={routeColumns} data={routes.slice(0, 5)} hidePagination />
      </LabeledExample>
      <LabeledExample label="Server pagination (page 5 of 100, rowCount 1000)">
        <DataTable
          columns={routeColumns}
          data={manyRoutes.slice(40, 50)}
          getRowId={(row) => row.id}
          manualPagination
          rowCount={1000}
          pagination={{ pageIndex: 4, pageSize: 10 }}
        />
      </LabeledExample>
    </div>
  ),
};

function ServerPaginationExample() {
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState<SortingState>([]);
  // The rows come with the pagination and sorting they were fetched for, so the table is loading
  // exactly while those differ from the current ones.
  const [loaded, setLoaded] = useState({ pagination, sorting, rows: manyRoutes.slice(0, 10) });
  const loading = loaded.pagination !== pagination || loaded.sorting !== sorting;
  const rows = loaded.rows;

  useEffect(() => {
    const sorted = sorting.length
      ? [...manyRoutes].sort((a, b) => (sorting[0].desc ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name)))
      : manyRoutes;
    const start = pagination.pageIndex * pagination.pageSize;
    // Simulates network latency; short enough to stay deterministic under the storybook test run.
    const timer = setTimeout(() => {
      setLoaded({ pagination, sorting, rows: sorted.slice(start, start + pagination.pageSize) });
    }, 50);
    return () => clearTimeout(timer);
  }, [pagination, sorting]);

  return (
    <DataTable
      columns={routeColumns}
      data={rows}
      getRowId={(row) => row.id}
      loading={loading}
      manualPagination
      manualSorting
      rowCount={1000}
      pagination={pagination}
      onPaginationChange={setPagination}
      sorting={sorting}
      onSortingChange={setSorting}
    />
  );
}

export const ServerPagination: Story = {
  render: () => <ServerPaginationExample />,
};

export const Interactions: Story = {
  play: async ({ canvas, canvasElement, userEvent, step, args }) => {
    const body = within(canvasElement.ownerDocument.body);

    await step('Clicking the Name header sorts ascending and reorders the first row', async () => {
      await expect(canvas.findByRole('cell', { name: 'route-25' })).resolves.toBeVisible();
      await userEvent.click(canvas.getByRole('button', { name: 'Name' }));
      await expect(canvas.findByRole('cell', { name: 'route-01' })).resolves.toBeVisible();
      await waitFor(() => expect(args.onSortingChange).toHaveBeenCalledWith([{ id: 'name', desc: false }]));
    });

    await step('Paging forward updates the range text and calls onPaginationChange', async () => {
      await expect(canvas.findByText('1-10 of 25')).resolves.toBeVisible();
      await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
      await expect(canvas.findByText('11-20 of 25')).resolves.toBeVisible();
      await waitFor(() => expect(args.onPaginationChange).toHaveBeenCalledWith({ pageIndex: 1, pageSize: 10 }));
    });

    await step('Changing the page size resets to page 1 and calls onPaginationChange', async () => {
      await userEvent.click(canvas.getByRole('combobox', { name: 'Rows per page' }));
      await userEvent.click(await body.findByRole('option', { name: '20 / page' }));
      await expect(canvas.findByText('1-20 of 25')).resolves.toBeVisible();
      await waitFor(() => expect(args.onPaginationChange).toHaveBeenCalledWith({ pageIndex: 0, pageSize: 20 }));
    });
  },
};

/** A column with `meta.filter` gets a funnel in its header. Several values of one column match any of them. */
export const ColumnFilter: Story = {
  render: () => (
    <DataTable
      columns={[
        { id: 'name', accessorKey: 'name', header: 'Name', enableSorting: false },
        {
          id: 'upstream',
          accessorKey: 'upstream',
          header: 'Upstream',
          enableSorting: false,
          filterFn: 'oneOf',
          meta: {
            filter: {
              label: 'Upstream',
              options: [1, 2, 3, 4, 5].map((n) => ({
                value: `upstream-${n}`,
                label: `upstream-${n}`,
                count: routes.filter((route) => route.upstream === `upstream-${n}`).length,
              })),
            },
          },
        },
      ]}
      data={routes}
      getRowId={(row) => row.id}
    />
  ),
};
