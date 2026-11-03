import { Button, Checkbox, Input } from '@api7/ui-components';
import {
  DataTable,
  DataTableRowActions,
  type DataTableColumnDef,
  type DataTableProps,
} from '@api7/ui-components/data-table';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ColumnFiltersState, PaginationState, SortingState } from '@tanstack/react-table';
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
    refreshing: { control: 'boolean', description: 'Shows a busy overlay while retaining the current rows.' },
    showHeader: { control: 'boolean', description: 'Shows column headers; omit on subsequent table groups.' },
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

/** `end` is the right edge in LTR. Scroll the middle columns; Actions remains reachable. */
export const PinnedColumns: Story = {
  render: () => (
    <div className="w-full max-w-[640px]">
      <DataTable
        columns={routeColumns.map((column) => ({
          ...column,
          size: column.id === 'actions' ? 180 : 240,
          enableSorting: column.enableSorting ?? false,
        }))}
        data={routes.slice(0, 5)}
        columnPinning={{ start: [], end: ['actions'] }}
        hidePagination
      />
    </div>
  ),
};

interface CompatibilityIssue {
  id: string;
  message: string;
  resources: { name: string; href: string }[];
}
const issues: CompatibilityIssue[] = [
  {
    id: 'plugin',
    message: 'Plugin configuration needs attention',
    resources: [
      { name: 'Route A', href: '#route-a' },
      { name: 'Route B', href: '#route-b' },
    ],
  },
  { id: 'runtime', message: 'Runtime version differs', resources: [] },
];

export const ExpandableRows: Story = {
  render: () => (
    <DataTable
      columns={[{ accessorKey: 'message', header: 'Compatibility issue', enableSorting: false }]}
      data={issues}
      getRowId={(issue) => issue.id}
      getRowCanExpand={(row) => row.original.resources.length > 0}
      defaultExpanded={{ plugin: true }}
      renderExpandedRow={(row) => (
        <ul className="space-y-2 py-1">
          {row.original.resources.map((resource) => (
            <li key={resource.href} className="flex items-start gap-3">
              <span className="basis-[120px] shrink-0 text-muted-foreground">Route</span>
              <a className="break-all text-primary-text hover:underline" href={resource.href}>
                {resource.name}
              </a>
            </li>
          ))}
        </ul>
      )}
      hidePagination
    />
  ),
};

const labelGroups = [
  { key: 'config', values: ['production', 'staging'] },
  { key: 'managed-by', values: ['automation', 'manual'] },
];

function GroupedFilterExample({ groups = labelGroups }: { groups?: typeof labelGroups }) {
  const [filters, setFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState<SortingState>([]);
  // The application maps these controlled values to its API request parameters.
  // Fixture rows deliberately stay unchanged here: all three operations belong to the server.
  return (
    <div className="space-y-4">
      <DataTable
        columns={[
          routeColumns[0],
          {
            id: 'labels',
            header: 'Labels',
            cell: () => 'config:production',
            meta: {
              filter: {
                label: 'Labels',
                applyOn: 'close',
                contentClassName: 'w-max min-w-[120px] max-h-[300px] rounded-sm border-0 p-0',
                render: ({ value, onValueChange }) => (
                  <div>
                    {groups.length === 0 ? (
                      <p className="p-4 text-sm font-semibold text-muted-foreground">No labels</p>
                    ) : (
                      groups.map((group) => (
                        <fieldset key={group.key} className="py-1">
                          <legend className="sr-only">{group.key}</legend>
                          <div aria-hidden="true" className="flex h-6 items-center px-2 text-xs text-muted-foreground">
                            {group.key}
                          </div>
                          {group.values.map((item) => {
                            const key = `${group.key}:${item}`;
                            return (
                              <label
                                key={key}
                                className={`flex h-10 items-center gap-2 px-4 text-sm ${value.includes(key) ? 'bg-accent-hover' : ''}`}
                              >
                                <Checkbox
                                  checked={value.includes(key)}
                                  onCheckedChange={(checked) =>
                                    onValueChange(checked ? [...value, key] : value.filter((v) => v !== key))
                                  }
                                />
                                {item}
                              </label>
                            );
                          })}
                        </fieldset>
                      ))
                    )}
                  </div>
                ),
              },
            },
          },
          routeColumns[4],
        ]}
        data={routes.slice(0, 10)}
        getRowId={(row) => row.id}
        columnFilters={filters}
        onColumnFiltersChange={setFilters}
        manualFiltering
        pagination={pagination}
        onPaginationChange={setPagination}
        manualPagination
        rowCount={100}
        sorting={sorting}
        onSortingChange={(next) => {
          setSorting(next);
          setPagination((previous) => ({ ...previous, pageIndex: 0 }));
        }}
        manualSorting
      />
      <p className="text-sm text-muted-foreground">
        Synthetic server example: draft selections apply on dismissal. API parameters:
      </p>
      <pre className="overflow-auto text-xs">{JSON.stringify({ filters, pagination, sorting }, null, 2)}</pre>
    </div>
  );
}

export const CustomFilterPanel: Story = {
  render: () => <GroupedFilterExample />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Filter Labels' }));
    await userEvent.click(body.getByRole('checkbox', { name: 'production' }));
    await expect(canvas.getByRole('button', { name: 'Filter Labels, 1 selected' })).toBeVisible();
    await expect(canvasElement.querySelector('pre')).toHaveTextContent('"filters": []');
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('button', { name: 'Filter Labels, 1 selected' })).toBeVisible();
  },
};

export const CustomFilterEmpty: Story = {
  render: () => <GroupedFilterExample groups={[]} />,
};

export const CustomFilterOverflow: Story = {
  render: () => (
    <GroupedFilterExample
      groups={[...labelGroups, { key: 'team', values: Array.from({ length: 12 }, (_, index) => `team-${index + 1}`) }]}
    />
  ),
};

export const RepeatedHeadersAndRefresh: Story = {
  render: () => (
    <div className="space-y-4">
      <DataTable
        className="[&_table]:border [&_table]:border-border [&_td]:border-r [&_td]:border-border [&_th]:border-r [&_th]:border-border"
        columns={routeColumns.map((column) => ({
          ...column,
          size: column.id === 'actions' ? 160 : 192,
          enableSorting: false,
        }))}
        data={routes.slice(0, 2)}
        hidePagination
      />
      <DataTable
        className="[&_table]:border [&_table]:border-border [&_td]:border-r [&_td]:border-border"
        columns={routeColumns.map((column) => ({
          ...column,
          size: column.id === 'actions' ? 160 : 192,
          enableSorting: false,
        }))}
        data={routes.slice(2, 4)}
        showHeader={false}
        refreshing
        hidePagination
      />
    </div>
  ),
};
