# DataTable

Import the component and state types from `@api7/ui-components/data-table`.
Unsized, unpinned tables use natural table layout. Option filters apply
immediately by default. The corresponding Storybook examples
are `PinnedColumns`, `CustomFilterPanel`, `ExpandableRows`, and
`RepeatedHeadersAndRefresh`. Screenshots below were captured from these stories
using synthetic data.

## Fixed action columns and widths

Actions stays visible while the middle columns scroll. The shadow disappears at the end.

![Pinned Actions before horizontal scrolling](../../../../storybook/stories/components/data-table/screenshots/pinned-columns.png)

![Pinned Actions at the end of horizontal scrolling](../../../../storybook/stories/components/data-table/screenshots/pinned-columns-scrolled.png)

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

Pinning uses TanStack v9's logical `start`/`end` regions. `end` is the right edge in
LTR. In RTL, it is the left edge. Use `start` to pin to the opposite edge.
Multiple pinned columns follow their array order. Supply
`defaultColumnPinning` for internal state, or pair `columnPinning` with
`onColumnPinningChange` when a custom header calls `column.pin(...)`.

Pinning or an explicit `size` enables a fixed-layout colgroup. Column `size`
(default 150px) is clamped by TanStack's `minSize`/`maxSize` and sets the base width.
The table fills its container and overflows horizontally when the sum exceeds it.
The browser can distribute extra width when the container is wider than that sum;
actual colgroup widths are measured for sticky offsets, including after resizing.
The inner edge of each pinned region gets a shadow only while content is hidden
under that edge. Long text wraps; use custom cell content for ellipsis or tooltips.
The wrapper needs a bounded width (and `min-width: 0` when inside flex/grid).

## Custom filter panels and commit timing

![Custom filter panel with grouped label choices](../../../../storybook/stories/components/data-table/screenshots/custom-filter-panel.png)

```tsx
const columns = [
  {
    id: 'labels',
    header: 'Labels',
    cell: ({ row }) => <LabelList labels={row.original.labels} />,
    meta: {
      filter: {
        label: 'Labels',
        applyOn: 'close',
        render: ({ value, onValueChange, reset, close }) => (
          <GroupedLabels value={value} onChange={onValueChange} onReset={reset} onDone={close} />
        ),
        onOpenChange: (open) => {
          /* optional popup lifecycle notification */
        },
      },
    },
  },
];
```

`render` replaces the checkbox menu with a labeled Popover. It supports grouped
checkboxes, an application empty state, and other custom controls; the panel has a
bounded scroll area. Values remain `string[]`, so grouped label key/value pairs
can be encoded as strings by the application. The active funnel/count reflects
the committed column filter, not its pending draft.

`applyOn: 'close'` captures current choices on open, keeps edits local, and calls
`onColumnFiltersChange` once when a changed draft is dismissed by outside click,
Escape, the trigger, or `close()`. Escape also commits the draft.
Reset changes the draft to `defaultValue` (or clears it)
and follows the same commit timing. Unchanged choices do not cause a request or
page reset. Unmounting the filter discards its draft. A controlled update is
reflected on the next open; an edited draft remains local while the panel is open.
`onOpenChange` runs after the commit callback on close; fetch from
`onColumnFiltersChange` rather than fetching again in this lifecycle callback.

The same `applyOn` and lifecycle options work with the original `options` menu.
Omitting `applyOn` keeps immediate updates. Option ReactNode labels, counts,
default choices, Reset, and preventing the last default choice from being
unchecked remain supported. Client-side enum filters use `filterFn: 'oneOf'`;
server filters use `manualFiltering` and map the committed values to API parameters.

## Expandable details

![An expanded row with resource links and a second row without an expand control](../../../../storybook/stories/components/data-table/screenshots/expandable-rows.png)

```tsx
<DataTable
  columns={issueColumns}
  data={issues}
  getRowId={(issue) => issue.id}
  getRowCanExpand={(row) => row.original.resources.length > 0}
  renderExpandedRow={(row) => <ResourceList resources={row.original.resources} />}
  expanded={expanded}
  onExpandedChange={setExpanded}
/>
```

The component adds a keyboard-accessible expand button only to eligible rows.
The detail cell spans the entire table (including the expand column), and its
content stays on its parent's page without increasing `rowCount`. Keep resource
links and other business content in `renderExpandedRow`.

Omit `expanded` for internal state, optionally initialized with `defaultExpanded`.
Both accept TanStack `ExpandedState`: `true` or an ID-to-boolean record. Eligibility
is always checked even for `expanded={true}`. Use stable `getRowId` values to retain
expansion when sorting, fetching fresh objects, or leaving and returning to a page.
Controlled callbacks report the proposed state; rendering waits for the owner to
accept it. Expansion is not reset automatically. These are sibling detail rows,
not tree data.

## Repeated headers, initial loading, and background refresh

![Successive table groups with one header and retained rows during refresh](../../../../storybook/stories/components/data-table/screenshots/repeated-headers-and-refresh.png)

Show the header on the first group and distinguish initial loading from refresh:

```tsx
<DataTable
  columns={columns}
  data={data ?? []}
  showHeader={groupIndex === 0}
  loading={isLoading}
  refreshing={!isLoading && isValidating}
/>
```

`showHeader` defaults to `true`. Set it to `false` for subsequent table groups.
`loading` replaces rows with skeletons. `refreshing` sets `aria-busy` and shows an
overlay spinner while preserving rows, links, and mounted expanded content;
`loading` takes precedence if both are true. Keep the last fetched data in the
application during refresh; the table does not cache prior `data` props.

## Server state and page resets

Keep sorting, filters, and pagination controlled and enable all corresponding
`manual*` flags. DataTable renders the rows passed by the server without sorting,
filtering, or slicing them again.

```tsx
<DataTable
  columns={columns}
  data={response.items}
  rowCount={response.total}
  getRowId={(row) => row.id}
  manualSorting
  sorting={sorting}
  onSortingChange={(next) => {
    setSorting(next);
    // Reset to the first page when changing server-side sorting.
    setPagination((previous) => ({ ...previous, pageIndex: 0 }));
  }}
  manualFiltering
  columnFilters={filters}
  onColumnFiltersChange={setFilters}
  manualPagination
  pagination={pagination}
  onPaginationChange={setPagination}
/>
```

Convert these states to your API's request parameters: zero-based `pageIndex`
to its page/offset, `pageSize` to its limit, sorting IDs/`desc` to its sort keys,
and filter values to its label/status parameters. API-specific encoding, search,
reset-all, permissions, and reload callbacks stay in the application.

A committed filter change resets pagination to index zero once. A page-size
change does the same. Sorting resets client pagination; with `manualPagination`,
the app owns the sorting reset as shown above. If `rowCount` shrinks below the
current page, the table reports a correction to the last available page.
