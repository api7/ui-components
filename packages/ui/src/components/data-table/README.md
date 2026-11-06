# DataTable

Import `DataTable`, `DataTableColumnDef`, and `ColumnPinningState` from `@api7/ui-components/data-table`. The `PinnedColumns` and `RepeatedHeaders` Storybook examples use synthetic data to demonstrate these layouts.

## Column widths and fixed actions

Actions stays visible while the middle columns scroll. Its edge shadow disappears when there is no more content hidden beneath it.

```tsx
<DataTable
  columns={[
    { accessorKey: 'name', header: 'Name', size: 260 },
    { accessorKey: 'description', header: 'Description', size: 480 },
    { id: 'actions', header: 'Actions', size: 160, cell: ({ row }) => <Actions item={row.original} /> },
  ]}
  data={items}
  columnPinning={{ start: [], end: ['actions'] }}
/>
```

Pinning uses TanStack v9's logical `start`/`end` regions. `end` is the right edge in LTR and the left edge in RTL. Use `start` to pin to the opposite edge. Multiple pinned columns follow their array order.

Only leaf column headers and cells are sticky. Parent group headers scroll with the table, including when all of their leaves are pinned, because a group can span multiple pinning regions.

Supply `defaultColumnPinning` for internal state, or pair `columnPinning` with `onColumnPinningChange` when a custom header calls `column.pin(...)`. Controlled callbacks report the proposed state; the owner must accept it to update the table.

Pinning or an explicit `size` enables a fixed-layout colgroup. Column `size` (default 150px) is clamped by TanStack's `minSize`/`maxSize` and sets the base width. The table fills its container and overflows horizontally when the sum exceeds it. The browser can distribute extra width when the container is wider than that sum; actual colgroup widths are measured for sticky offsets, including after resizing. Header, body, and skeleton cells follow the same order and widths.

The inner edge of each pinned region gets a continuous shadow only while content is hidden under that edge. Long text wraps; use custom cell content for ellipsis or tooltips. The wrapper needs a bounded width (and `min-width: 0` when inside flex/grid). Unsized, unpinned tables retain their natural layout.

## Successive table groups

`showHeader` defaults to `true`. When several groups share the same columns, show the header on the first table and hide it visually on subsequent tables. Use matching column sizes to keep the independent tables aligned.

```tsx
<div className="space-y-4">
  {groups.map((group, index) => (
    <DataTable key={group.id} columns={columns} data={group.items} showHeader={index === 0} hidePagination />
  ))}
</div>
```

Borders and group spacing can be composed with `className`, as in the `RepeatedHeaders` story. Hiding headers preserves body cells, empty states, loading skeletons, and pagination.

When `showHeader` is `false`, plain column names remain in native header cells, with only their text visually hidden. The header section, rows, and cells retain their native table display values. Browser tests cover layout, names, and keyboard navigation; Safari with VoiceOver has not been manually verified. A string `header` supplies the name. For custom header renderers, set `meta.accessibleLabel`; the column ID is the fallback. Hidden headers never render custom header content, sorting buttons, or filter controls, so these controls cannot receive keyboard focus. Use application-owned controls when needed.

```tsx
{ accessorKey: 'name', header: () => <CustomNameHeader />, meta: { accessibleLabel: 'Name' } }
```

## Column filters and custom panels

A column's `meta.filter` accepts either `options` for the existing checkbox menu or `render` for custom controls in a Popover. Both use a `string[]` filter value, the header funnel and selected count, Reset semantics, and `applyOn: 'change' | 'close'`. The default is `change`, so existing option menus continue to filter immediately.

```tsx
import { DataTable, type DataTableFilterPanelProps } from '@api7/ui-components/data-table';

const filter = {
  label: 'Labels',
  applyOn: 'close' as const,
  render: (props: DataTableFilterPanelProps) => <LabelPicker {...props} />,
};

<DataTable
  columns={[{ id: 'labels', header: 'Labels', meta: { filter } }]}
  data={rows}
  manualFiltering
  columnFilters={filters}
  onColumnFiltersChange={setFilters}
/>;
```

The renderer receives `value`, `onValueChange(next)`, `reset()` and `close()`. Render a component inside the callback when the custom controls need hooks. `contentClassName` customizes the panel surface. Its default width is 18rem, with bounded vertical scrolling and a viewport width limit. These bounds apply only to custom panels; built-in option menus retain their existing layout.

With `applyOn: 'close'`, selection changes update a draft and the funnel's count while the rows and `columnFilters` stay unchanged. Closing the filter with its trigger, an outside click, Escape, or `close()` commits the draft once. Escape applies the draft, it does not cancel it. Changing the value and calling `close()` in one event commits the new value. `reset()` clears the draft, or restores `defaultValue`, and follows the same commit timing. Opening without edits or undoing all edits does not emit a filter update or reset pagination. Unmounting the filter does not commit it.

`onOpenChange(open)` observes the outer filter panel or menu, after the commit on close. It is a lifecycle notification, not the place to apply the same filter a second time. A nested Combobox popup can open or close without committing the outer panel. The example configures Escape to dismiss the open Combobox list first, then dismiss and apply the filter on the next Escape.

Each opening starts from the current controlled value. An external update while an untouched panel is open is preserved on dismissal. If the user edits the draft, their selection is submitted on close, and the controlled owner decides whether to accept it. Reset external selections in the application when their data source changes.

`defaultValue` describes checked options for the unfiltered state, not an initial row filter. Choosing all defaults is normalized to no filter. When it is nonempty, the last selection cannot be cleared; Reset restores the defaults. The custom panel receives the same enforced selection rules.

### Composing with Combobox

The `DataTable/Custom Filters/Grouped Combobox` story uses the public Combobox parts for searchable, grouped, multiple selection and removable chips. It uses synthetic services and application-owned matching with `manualFiltering`, not a backend request. Choices within a group match any selected value, while different groups must all match. This matching rule belongs to the application.

Combobox owns searching and picking options. DataTable owns the column filter value and commit timing. Pass `value` and `onValueChange` from the panel into a controlled Combobox; do not connect the Combobox's `onOpenChange` to the panel's `close`. Combobox normally clears its selection on Escape when its list is closed. In this composition, cancel that value change and let the event reach the outer panel so Escape applies the draft instead:

```tsx
<Combobox
  multiple
  items={items}
  value={value}
  onValueChange={(next, details) => {
    if (details.reason === 'escape-key') {
      details.cancel();
      details.allowPropagation();
      return;
    }
    onValueChange(next);
  }}
>
  {/* Input, chips, groups, and items. */}
</Combobox>
```

Existing Combobox `loadItems` can supply remote choices independently of the table's data requests.

For local scalar values, use `filterFn: 'oneOf'`, or supply a TanStack filter function for other row shapes. For server filtering, keep `columnFilters` and `onColumnFiltersChange` controlled with `manualFiltering`, translate the string values into API parameters in the application, and update rows from the response. Committing a changed filter resets pagination to page 1 through the existing callback; draft edits do not.

`DataTableColumnFilter` is now a union requiring either `options` or `render`. Existing option objects work unchanged. A wrapper that previously used `interface Filter extends DataTableColumnFilter` should use `type Filter = DataTableColumnFilter & { ... }` instead. When omitting fields, distribute `Omit` over the union to preserve its mutually exclusive variants.

## Expanded detail rows

`renderExpandedRow` adds a 48px leading column with a plus/minus button and renders a detail cell spanning the table beneath its parent. The `ExpandableRows` story demonstrates a configuration report with synthetic resource links. The detail cell has 16px padding, a 22px line height at the default 14px font size, and a subtle foreground tint that stays unchanged on hover. Content layout belongs to the caller.

```tsx
<DataTable
  columns={columns}
  data={issues}
  getRowId={(issue) => issue.id}
  getRowCanExpand={(issue) => issue.resources.length > 0}
  renderExpandedRow={(issue) => <ResourceList resources={issue.resources} />}
  defaultExpanded={{ 'issue-1': true }}
  hidePagination
/>
```

All rows are expandable by default when a renderer is provided. `getRowCanExpand` can exclude rows without details; these keep an empty leading cell for alignment. Clicking a data cell does not expand the row. The button supports Enter and Space, exposes `aria-expanded`, and references the rendered detail row through `aria-controls`. Control labels and the visually hidden column name are localized through `ConfigProvider`.

The accessible label deliberately describes the next action, switching between "Expand row" and "Collapse row" to follow the existing plus/minus table interaction. `aria-expanded` also exposes the current state. These localized labels are shared by all rows, with the enclosing table row providing resource context.

Use `defaultExpanded` for internal state, or pair `expanded` with `onExpandedChange` for controlled state. Both accept the exported `ExpandedState`: a map of row IDs to booleans, or `true` to expand every eligible row. Controlled callbacks propose the next state without changing the displayed state until the owner accepts it. Several rows can be expanded simultaneously.

Provide a stable `getRowId` when data can be sorted, filtered, paged or refreshed. Expansion is retained by row ID across those changes, and detail rows do not contribute to pagination counts. Details mount on first expansion and remain mounted while collapsed, preserving their local state while the row stays eligible. Returning `false` from `getRowCanExpand` or removing a parent from the rendered page unmounts its details and clears their local state. Becoming eligible again mounts fresh details; the row's expansion state is retained separately. Without `renderExpandedRow`, no expansion column or detail content is rendered.

Expansion works with grouped or visually hidden headers, loading and empty states, and pinned columns. When columns are pinned at `start`, the leading expansion column is pinned alongside them. With pinned columns, detail content stays within the visible table area during horizontal scrolling. Resource navigation, fetching and empty detail content remain application responsibilities.

For sized tables with expansion, data columns share the remaining width in proportion to their `size`, while the leading column stays 48px. The minimum table width is the sum of data column sizes plus 48px, so columns keep their requested widths when scrolling is needed. When the container is wider, a fixed-layout table with only pixel column widths would distribute spare space to the expansion column too. Proportional data columns prevent that widening; for example, sizes of 100 and 200 render as 184 and 368 in a 600px container, beside the 48px control column.
