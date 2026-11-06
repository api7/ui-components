import {
  Badge,
  Button,
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxItem,
  ComboboxValue,
} from '@api7/ui-components';
import {
  DataTable,
  type ColumnFiltersState,
  type DataTableColumnDef,
  type DataTableFilterPanelProps,
} from '@api7/ui-components/data-table';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';

const groups = [
  { label: 'Environment', items: ['environment: production', 'environment: staging'] },
  { label: 'Team', items: ['team: payments', 'team: platform'] },
];
const items = groups.flatMap((group) => group.items);
interface Service {
  name: string;
  environment: string;
  team: string;
}
const services: Service[] = [
  { name: 'checkout', environment: 'production', team: 'payments' },
  { name: 'billing', environment: 'staging', team: 'payments' },
  { name: 'identity', environment: 'production', team: 'platform' },
  { name: 'notifications', environment: 'staging', team: 'platform' },
  { name: 'invoices', environment: 'production', team: 'payments' },
  { name: 'audit', environment: 'production', team: 'platform' },
];

function LabelFilter({ value, onValueChange, reset, close }: DataTableFilterPanelProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">Filter labels</p>
      <Combobox
        items={items}
        multiple
        value={value}
        onValueChange={(next, details) => {
          // Escape dismisses the enclosing filter instead of clearing its selection.
          if (details.reason === 'escape-key') {
            details.cancel();
            details.allowPropagation();
            return;
          }
          onValueChange(next);
        }}
      >
        <ComboboxValue>
          {(selected: string[]) => (
            <ComboboxChips>
              {selected.map((item) => (
                <ComboboxChip key={item}>{item}</ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label="Search labels" placeholder="Search labels" />
            </ComboboxChips>
          )}
        </ComboboxValue>
        <ComboboxContent>
          {groups.map((group) => (
            <ComboboxGroup key={group.label} items={group.items}>
              <ComboboxGroupLabel>{group.label}</ComboboxGroupLabel>
              {group.items.map((item) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              ))}
            </ComboboxGroup>
          ))}
        </ComboboxContent>
      </Combobox>
      <p className="text-xs text-muted-foreground">Selections apply when this panel closes.</p>
      <div className="flex justify-between gap-2">
        <Button size="sm" variant="ghost" onClick={reset}>
          Reset
        </Button>
        <Button size="sm" onClick={close}>
          Done
        </Button>
      </div>
    </div>
  );
}

const columns: DataTableColumnDef<Service>[] = [
  { accessorKey: 'name', header: 'Name', enableSorting: false },
  {
    id: 'labels',
    header: 'Labels',
    enableSorting: false,
    accessorFn: (service) => [`environment: ${service.environment}`, `team: ${service.team}`],
    cell: ({ getValue }) => (
      <div className="flex flex-wrap gap-2">
        {getValue<string[]>().map((label) => (
          <Badge key={label}>{label}</Badge>
        ))}
      </div>
    ),
    meta: {
      filter: {
        label: 'Labels',
        applyOn: 'close',
        contentClassName: 'w-80',
        render: (props) => <LabelFilter {...props} />,
      },
    },
  },
];

function CustomFiltersExample() {
  const [filters, setFilters] = useState<ColumnFiltersState>([]);
  const chosen = (filters.find((filter) => filter.id === 'labels')?.value ?? []) as string[];
  // The application owns matching, just as a server would with manualFiltering. Values within one
  // group are alternatives, while choices from different groups must all match.
  const filtered = services.filter((service) =>
    groups.every((group) => {
      const selected = group.items.filter((item) => chosen.includes(item));
      const labels = [`environment: ${service.environment}`, `team: ${service.team}`];
      return selected.length === 0 || selected.some((item) => labels.includes(item));
    })
  );
  return (
    <div className="w-full max-w-3xl space-y-3">
      <h2 className="text-lg font-semibold">Services</h2>
      <p className="text-sm text-muted-foreground">
        Filter by environment and team. Open the funnel beside Labels to search and select values.
      </p>
      <DataTable
        columns={columns}
        data={filtered}
        getRowId={(service) => service.name}
        columnFilters={filters}
        onColumnFiltersChange={setFilters}
        manualFiltering
      />
    </div>
  );
}

const meta = {
  title: 'DataTable/Custom Filters',
  component: CustomFiltersExample,
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof CustomFiltersExample>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Synthetic service data, with grouped Combobox choices and application-owned filtering. */
export const GroupedCombobox: Story = {};

export const Interactions: Story = {
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const body = within(canvasElement.ownerDocument.body);
    await step('Select from two groups without applying while the panel is open', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Filter Labels' }));
      const input = await body.findByRole('combobox', { name: 'Search labels' });
      await userEvent.type(input, 'production');
      await userEvent.click(await body.findByRole('option', { name: 'environment: production' }));
      await userEvent.type(input, 'payments');
      await userEvent.click(await body.findByRole('option', { name: 'team: payments' }));
      await expect(canvas.getByText('1-6 of 6')).toBeVisible();
      await userEvent.click(input);
      await expect(body.findByRole('listbox')).resolves.toBeVisible();
      await userEvent.keyboard('{Escape}');
      await expect(body.getByRole('dialog', { name: 'Filter Labels' })).toBeVisible();
      await expect(canvas.getByText('1-6 of 6')).toBeVisible();
    });
    await step('Closing the outer panel applies the choices, and reopening retains them', async () => {
      await userEvent.click(body.getByRole('button', { name: 'Done' }));
      await expect(canvas.findByText('1-2 of 2')).resolves.toBeVisible();
      await expect(canvas.getByRole('cell', { name: 'checkout' })).toBeVisible();
      await expect(canvas.getByRole('cell', { name: 'invoices' })).toBeVisible();
      await userEvent.click(canvas.getByRole('button', { name: 'Filter Labels, 2 selected' }));
      await expect(body.findByRole('button', { name: 'Remove environment: production' })).resolves.toBeVisible();
      await expect(body.findByRole('button', { name: 'Remove team: payments' })).resolves.toBeVisible();
    });
    await step('Reset waits for dismissal before restoring all rows', async () => {
      await userEvent.click(body.getByRole('button', { name: 'Reset' }));
      await expect(canvas.getByText('1-2 of 2')).toBeVisible();
      await userEvent.click(body.getByRole('button', { name: 'Done' }));
      await expect(canvas.findByText('1-6 of 6')).resolves.toBeVisible();
      await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument());
    });
  },
};
