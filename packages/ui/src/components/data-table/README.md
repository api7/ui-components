# DataTable layout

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
