import {
  AsyncCombobox,
  type AsyncComboboxRequest,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxValue,
  Field,
  FieldDescription,
  FieldLabel,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';

const ITEMS = Array.from({ length: 24 }, (_, index) => ({
  value: String(index + 1),
  label: `Workspace ${String(index + 1).padStart(2, '0')}`,
}));
type Item = (typeof ITEMS)[number];

async function loadItems({ search, page, signal }: AsyncComboboxRequest) {
  await new Promise<void>((resolve, reject) => {
    const abort = () => {
      clearTimeout(timeout);
      reject(signal.reason);
    };
    const timeout = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve();
    }, 200);
    signal.addEventListener('abort', abort, { once: true });
  });
  const matches = ITEMS.filter((item) => item.label.toLowerCase().includes(search.toLowerCase()));
  return { items: matches.slice((page - 1) * 8, page * 8), hasMore: page * 8 < matches.length };
}

const meta = {
  title: 'Combobox/Async',
  component: AsyncCombobox,
  args: { loadItems },
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof AsyncCombobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SearchAndPagination: Story = {
  render: () => (
    <Field className="w-80">
      <FieldLabel>Workspace</FieldLabel>
      <AsyncCombobox loadItems={loadItems}>
        <ComboboxInput placeholder="Search workspaces" />
        <ComboboxContent>
          {(item: Item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </AsyncCombobox>
      <FieldDescription>Search by name or scroll to load more workspaces.</FieldDescription>
    </Field>
  ),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const body = within(canvasElement.ownerDocument.body);
    const input = canvas.getByRole('combobox');
    await step('Opening loads the first page', async () => {
      await userEvent.click(input);
      await expect(await body.findByRole('option', { name: 'Workspace 01' })).toBeVisible();
      await expect(body.queryByRole('option', { name: 'Workspace 09' })).not.toBeInTheDocument();
    });
    await step('Scrolling appends the next page', async () => {
      const popup = body.getByRole('listbox').parentElement!;
      popup.scrollTop = popup.scrollHeight;
      popup.dispatchEvent(new Event('scroll'));
      await expect(await body.findByRole('option', { name: 'Workspace 09' })).toBeInTheDocument();
      await expect(body.getByRole('option', { name: 'Workspace 01' })).toBeInTheDocument();
    });
    await step('Searching starts again at page one', async () => {
      await userEvent.type(input, '24');
      await expect(await body.findByRole('option', { name: 'Workspace 24' })).toBeVisible();
      await expect(body.queryByRole('option', { name: 'Workspace 01' })).not.toBeInTheDocument();
      await userEvent.click(body.getByRole('option', { name: 'Workspace 24' }));
      await waitFor(() => expect(input).toHaveValue('Workspace 24'));
      await waitFor(() => expect(body.queryByRole('listbox')).not.toBeInTheDocument());
    });
  },
};

export const Multiple: Story = {
  render: () => (
    <Field className="w-80">
      <FieldLabel>Workspaces</FieldLabel>
      <AsyncCombobox
        loadItems={loadItems}
        multiple
        defaultValue={[ITEMS[0], ITEMS[23]]}
        isItemEqualToValue={(a, b) => a.value === b.value}
      >
        <ComboboxValue>
          {(value: Item[]) => (
            <ComboboxChips>
              {value.map((item) => (
                <ComboboxChip key={item.value}>{item.label}</ComboboxChip>
              ))}
              <ComboboxChipsInput placeholder="Search workspaces" />
            </ComboboxChips>
          )}
        </ComboboxValue>
        <ComboboxContent>
          {(item: Item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </AsyncCombobox>
      <FieldDescription>Selected workspaces remain available while searching.</FieldDescription>
    </Field>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('combobox'));
    await userEvent.type(canvas.getByRole('combobox'), '12');
    await userEvent.click(await body.findByRole('option', { name: 'Workspace 12' }));
    await expect(canvas.getByRole('button', { name: 'Remove Workspace 01' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Remove Workspace 24' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Remove Workspace 12' })).toBeVisible();
    await userEvent.click(canvas.getByText('Selected workspaces remain available while searching.'));
    await waitFor(() => expect(body.queryByRole('listbox')).not.toBeInTheDocument());
    await expect(canvas.getByRole('button', { name: 'Remove Workspace 12' })).toBeVisible();
  },
};

export const Options: Story = {
  render: () => (
    <Field className="w-80">
      <FieldLabel>Workspace</FieldLabel>
      <AsyncCombobox loadItems={loadItems} defaultOpen>
        <ComboboxInput placeholder="Search workspaces" />
        <ComboboxContent>
          {(item: Item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </AsyncCombobox>
    </Field>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement.ownerDocument.body).findByRole('option', { name: 'Workspace 01' })
    ).toBeVisible();
  },
};

export const Loading: Story = {
  render: () => (
    <Field className="w-80">
      <FieldLabel>Workspace</FieldLabel>
      <AsyncCombobox loadItems={() => new Promise<never>(() => {})} defaultOpen>
        <ComboboxInput placeholder="Search workspaces" />
        <ComboboxContent>
          {(item: Item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </AsyncCombobox>
    </Field>
  ),
};

export const Error: Story = {
  render: () => (
    <Field className="w-80">
      <FieldLabel>Workspace</FieldLabel>
      <AsyncCombobox
        loadItems={async () => {
          throw new globalThis.Error('Unavailable');
        }}
        defaultOpen
      >
        <ComboboxInput placeholder="Search workspaces" />
        <ComboboxContent>
          {(item: Item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </AsyncCombobox>
    </Field>
  ),
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement.ownerDocument.body).findByRole('button', { name: 'Retry' })).toBeVisible();
  },
};

export const Empty: Story = {
  render: () => (
    <Field className="w-80">
      <FieldLabel>Workspace</FieldLabel>
      <AsyncCombobox loadItems={async () => ({ items: [], hasMore: false })} defaultOpen>
        <ComboboxInput placeholder="Search workspaces" />
        <ComboboxContent>
          {(item: Item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </AsyncCombobox>
    </Field>
  ),
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement.ownerDocument.body).findByText('No results')).toBeVisible();
  },
};
