'use client';

import { ExpandableRow } from '@/components/data-table/expandable-row';
import { FilterHeader, type DataTableColumnFilter } from '@/components/data-table/filter-header';
import { SortHeader } from '@/components/data-table/sort-header';
import { useTableLayout } from '@/components/data-table/use-table-layout';
import { DEFAULT_PAGE_SIZE_OPTIONS, Pagination } from '@/components/pagination/pagination';
import { Skeleton } from '@/components/skeleton/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/table/table';
import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import type {
  Column,
  ColumnDef,
  ColumnPinningState,
  ColumnFiltersState,
  ExpandedState,
  PaginationState,
  RowData,
  SortingState,
  TableFeatures,
} from '@tanstack/react-table';
import {
  columnFilteringFeature,
  columnPinningFeature,
  columnSizingFeature,
  constructFilterFn,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import type { ComponentProps, ReactNode } from 'react';
import { useEffect, useId, useState } from 'react';

const LOADING_ROW_COUNT = 4;
const EXPAND_COLUMN_WIDTH = 48;

// A row matches a filter column when its value is any of the chosen values, which are strings.
const filterFn_oneOf = constructFilterFn<TableFeatures, RowData>({
  filter: (value, chosen: string[]) => chosen.includes(String(value)),
  autoRemove: (chosen) => !Array.isArray(chosen) || chosen.length === 0,
});

const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  rowSortingFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  // `sortFn: 'auto'` only resolves registered functions; these are the ones it picks for strings
  // with numbers, plain text, dates and everything else, so columns keep type-aware sorting.
  // A filter column holds the list of the chosen values, and a row matches when its value is any of them.
  filterFns: { oneOf: filterFn_oneOf },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    datetime: sortFn_datetime,
    basic: sortFn_basic,
  },
});

type DataTableFeatures = typeof dataTableFeatures;

type DataTableColumnDef<TData extends RowData, TValue = unknown> = ColumnDef<DataTableFeatures, TData, TValue>;

function createDataTableColumnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>();
}

function hasColumnSize<TData extends RowData>(columns: readonly DataTableColumnDef<TData>[]): boolean {
  return columns.some(
    (column) => column.size !== undefined || ('columns' in column && hasColumnSize(column.columns ?? []))
  );
}

declare module '@tanstack/react-table' {
  // The type parameters must match TanStack's declaration even though this extension does not use them.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TFeatures extends TableFeatures, TData extends RowData, TValue> {
    /** Classes applied to this column's header and body cells. */
    className?: string;
    /** Plain column name for assistive technology when a custom header is visually hidden. */
    accessibleLabel?: string;
    /**
     * Puts an option menu or custom filter panel in the header. The filter value is the list of chosen values, so
     * a column that the table filters itself needs `filterFn: 'oneOf'` (a row matches when its value is any of them),
     * and with `manualFiltering` the owner of the data does the filtering.
     */
    filter?: DataTableColumnFilter;
  }
}

export interface DataTableProps<TData extends RowData> {
  // Columns with different value types share one array, which TanStack types as `any`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: DataTableColumnDef<TData, any>[];
  data: TData[];
  /** Stable row id; defaults to the row index. */
  getRowId?: (row: TData, index: number) => string;
  /** Detail content rendered in a full-width row below its parent. Enables the leading expansion column. */
  renderExpandedRow?: (row: TData) => ReactNode;
  /** Defaults to true when renderExpandedRow is supplied. Ineligible rows have no expansion button. */
  getRowCanExpand?: (row: TData) => boolean;
  /** Controlled expansion by row ID, or true for all eligible rows. */
  expanded?: ExpandedState;
  /** Initial expansion when expanded is uncontrolled. Later eligibility changes do not reset it. */
  defaultExpanded?: ExpandedState;
  /** Receives the proposed expansion state when a row is toggled. */
  onExpandedChange?: (expanded: ExpandedState) => void;
  /** Logical edges: `end` pins Actions to the right in an LTR layout. */
  columnPinning?: ColumnPinningState;
  defaultColumnPinning?: ColumnPinningState;
  onColumnPinningChange?: (pinning: ColumnPinningState) => void;
  sorting?: SortingState;
  defaultSorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  manualSorting?: boolean;
  /** The chosen values of the columns that have a `meta.filter`, as `{ id, value: string[] }`. */
  columnFilters?: ColumnFiltersState;
  onColumnFiltersChange?: (filters: ColumnFiltersState) => void;
  /** The filtering is done by the owner of the data, for example by the server, not by the table. */
  manualFiltering?: boolean;
  pagination?: PaginationState;
  defaultPagination?: PaginationState;
  onPaginationChange?: (pagination: PaginationState) => void;
  manualPagination?: boolean;
  rowCount?: number;
  pageSizeOptions?: number[];
  hidePagination?: boolean;
  /** Accessible name of the pagination region; set it when a page shows several tables. */
  paginationLabel?: string;
  loading?: boolean;
  /** Hide repeated headers visually while preserving plain column names for assistive technology. */
  showHeader?: boolean;
  /** Replaces the default "No Data" message. */
  empty?: ReactNode;
  /** Rendered above the table, right-aligned (search inputs, buttons). */
  toolbar?: ReactNode;
  className?: string;
}

function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  renderExpandedRow,
  getRowCanExpand,
  expanded,
  defaultExpanded,
  onExpandedChange,
  columnPinning,
  defaultColumnPinning,
  onColumnPinningChange,
  sorting,
  defaultSorting,
  onSortingChange,
  manualSorting,
  columnFilters,
  onColumnFiltersChange,
  manualFiltering,
  pagination,
  defaultPagination,
  onPaginationChange,
  manualPagination,
  rowCount,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  hidePagination,
  paginationLabel,
  loading,
  showHeader = true,
  empty,
  toolbar,
  className,
}: DataTableProps<TData>) {
  const messages = useMessages();
  const expansionColumnId = useId();
  const expandable = renderExpandedRow !== undefined;
  const [internalExpanded, setInternalExpanded] = useState<ExpandedState>(defaultExpanded ?? {});
  const expandedState = expanded ?? internalExpanded;
  const [internalPinning, setInternalPinning] = useState<ColumnPinningState>(
    defaultColumnPinning ?? { start: [], end: [] }
  );
  const pinningState = columnPinning ?? internalPinning;
  const [internalSorting, setInternalSorting] = useState<SortingState>(defaultSorting ?? []);
  const sortingState = sorting ?? internalSorting;
  const [internalFilters, setInternalFilters] = useState<ColumnFiltersState>([]);
  const filtersState = columnFilters ?? internalFilters;
  const [internalPagination, setInternalPagination] = useState<PaginationState>(
    defaultPagination ?? { pageIndex: 0, pageSize: pageSizeOptions[0] }
  );
  const paginationState = pagination ?? internalPagination;
  const effectiveRowCount = manualPagination ? (rowCount ?? 0) : data.length;
  const pageCount = Math.ceil(effectiveRowCount / paginationState.pageSize);
  // Renders the last page while an out-of-range page waits for the correction below, so the
  // body never flashes an empty page between the row count shrinking and the callback.
  const shownPagination =
    !hidePagination && pageCount > 0 && paginationState.pageIndex >= pageCount
      ? { ...paginationState, pageIndex: pageCount - 1 }
      : paginationState;

  const handlePaginationChange = (next: PaginationState) => {
    if (next.pageIndex === paginationState.pageIndex && next.pageSize === paginationState.pageSize) return;
    if (pagination === undefined) setInternalPagination(next);
    onPaginationChange?.(next);
  };

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
    getRowId,
    state: {
      expanded: expandedState,
      sorting: sortingState,
      columnFilters: filtersState,
      pagination: shownPagination,
      columnPinning: pinningState,
    },
    getRowCanExpand: (row) => expandable && (getRowCanExpand?.(row.original) ?? true),
    autoResetExpanded: false,
    onExpandedChange: (updater) => {
      const next = typeof updater === 'function' ? updater(expandedState) : updater;
      if (expanded === undefined) setInternalExpanded(next);
      onExpandedChange?.(next);
    },
    onColumnPinningChange: (updater) => {
      const next = typeof updater === 'function' ? updater(pinningState) : updater;
      if (columnPinning === undefined) setInternalPinning(next);
      onColumnPinningChange?.(next);
    },
    onColumnFiltersChange: (updater) => {
      const next = typeof updater === 'function' ? updater(filtersState) : updater;
      if (columnFilters === undefined) setInternalFilters(next);
      onColumnFiltersChange?.(next);
      // A change of the filters shows the first page again.
      handlePaginationChange({ ...paginationState, pageIndex: 0 });
    },
    manualFiltering,
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sortingState) : updater;
      if (sorting === undefined) setInternalSorting(next);
      onSortingChange?.(next);
      if (!manualPagination) handlePaginationChange({ ...paginationState, pageIndex: 0 });
    },
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater(paginationState) : updater;
      handlePaginationChange(next);
    },
    manualSorting,
    // Bypassing the paginated row model (rather than omitting its factory, which is now
    // registered statically in `dataTableFeatures`) is how `hidePagination` renders every row.
    manualPagination: manualPagination || hidePagination,
    enableSortingRemoval: true,
    autoResetPageIndex: false,
    sortDescFirst: false,
  });

  // A table that filters itself pages only the rows that match, so its pages are counted after the filters.
  const matchedCount =
    filtersState.length > 0 && !manualFiltering && !manualPagination
      ? table.getPrePaginatedRowModel().rows.length
      : effectiveRowCount;
  const matchedPageCount = Math.ceil(matchedCount / paginationState.pageSize);

  // Corrects the current page when the row count shrinks below it, e.g. after a server-side
  // filter reduces `rowCount` while the table was showing a later page.
  useEffect(() => {
    if (hidePagination) return;
    if (matchedPageCount > 0 && paginationState.pageIndex >= matchedPageCount) {
      // The row count comes from props, so no event handler can make this correction, and a controlled
      // table must report it to its owner through `onPaginationChange`.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      handlePaginationChange({ ...paginationState, pageIndex: matchedPageCount - 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchedPageCount, paginationState.pageIndex, paginationState.pageSize, hidePagination]);

  const startColumns = table.getStartVisibleLeafColumns();
  const endColumns = table.getEndVisibleLeafColumns();
  // Headers and row cells follow pinning order; the colgroup and skeletons must match it.
  const visibleColumns = [...startColumns, ...table.getCenterVisibleLeafColumns(), ...endColumns];
  const sized = visibleColumns.some((column) => column.getIsPinned()) || hasColumnSize(columns);
  const {
    tableRef,
    containerRef,
    containerWidth,
    columnStyles,
    cellClass: pinnedCellClass,
  } = useTableLayout(
    JSON.stringify([sized, expandable, visibleColumns.map((column) => [column.id, column.getSize()])]),
    expandable && startColumns.length > 0
      ? [{ id: expansionColumnId, getSize: () => EXPAND_COLUMN_WIDTH }, ...startColumns]
      : startColumns,
    endColumns
  );
  const cellClass = (column: Column<DataTableFeatures, TData>, header = false) =>
    cn(sized && '[overflow-wrap:anywhere]', pinnedCellClass(column.id, header), column.columnDef.meta?.className);

  return (
    <div className={cn('w-full min-w-0', className)} data-slot="data-table">
      {toolbar ? (
        <div className="flex justify-end gap-2 pb-3" data-slot="data-table-toolbar">
          {toolbar}
        </div>
      ) : null}
      <Table
        ref={tableRef}
        containerRef={containerRef}
        className={
          sized
            ? cn(
                'table-fixed border-separate border-spacing-0 [&_td]:border-b [&_td]:border-border',
                showHeader && '[&_th]:border-b [&_th]:border-border'
              )
            : undefined
        }
        style={sized ? { minWidth: table.getTotalSize() + (expandable ? EXPAND_COLUMN_WIDTH : 0) } : undefined}
      >
        {(sized || expandable) && (
          <colgroup>
            {expandable && <col data-column-id={expansionColumnId} style={{ width: EXPAND_COLUMN_WIDTH }} />}
            {visibleColumns.map((column) => (
              <col
                key={column.id}
                data-column-id={column.id}
                style={
                  sized
                    ? {
                        // Proportions give spare width to data columns and keep the expansion column at 48px.
                        width: expandable ? `${(column.getSize() / table.getTotalSize()) * 100}%` : column.getSize(),
                      }
                    : undefined
                }
              />
            ))}
          </colgroup>
        )}
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup, index) => (
            <TableRow key={headerGroup.id} className={showHeader ? undefined : 'border-b-0'}>
              {expandable && index === 0 && (
                <TableHead
                  rowSpan={table.getHeaderGroups().length}
                  className={cn(showHeader ? 'px-2' : 'h-0 p-0', pinnedCellClass(expansionColumnId, true))}
                  style={columnStyles.get(expansionColumnId)}
                >
                  <span className="sr-only">{messages.dataTable.rowDetails}</span>
                </TableHead>
              )}
              {headerGroup.headers.map((header) => {
                const canSort = header.column.getCanSort();
                const sorted = canSort ? header.column.getIsSorted() : false;
                const ariaSort = sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined;
                if (!showHeader) {
                  const definition = header.column.columnDef;
                  const label =
                    definition.meta?.accessibleLabel ??
                    (typeof definition.header === 'string' ? definition.header : header.column.id);
                  return (
                    <TableHead key={header.id} colSpan={header.colSpan} aria-sort={ariaSort} className="h-0 p-0">
                      {header.isPlaceholder ? null : <span className="sr-only">{label}</span>}
                    </TableHead>
                  );
                }
                const filter = header.column.columnDef.meta?.filter;
                const content = flexRender(header.column.columnDef.header, header.getContext());
                const title = canSort ? <SortHeader column={header.column}>{content}</SortHeader> : content;

                return (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cellClass(header.column, true)}
                    style={columnStyles.get(header.column.id)}
                    aria-sort={ariaSort}
                  >
                    {header.isPlaceholder ? null : filter ? (
                      <div className="flex items-center gap-1">
                        {title}
                        <FilterHeader column={header.column} filter={filter} />
                      </div>
                    ) : (
                      title
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody className="[&_[data-expanded-row]:hover]:bg-transparent">
          {loading ? (
            Array.from({ length: LOADING_ROW_COUNT }).map((_, rowIndex) => (
              <TableRow key={`skeleton-${rowIndex}`} className="h-14">
                {expandable && (
                  <TableCell
                    className={pinnedCellClass(expansionColumnId)}
                    style={columnStyles.get(expansionColumnId)}
                  />
                )}
                {visibleColumns.map((column) => (
                  <TableCell key={column.id} className={cellClass(column)} style={columnStyles.get(column.id)}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : table.getRowModel().rows.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={visibleColumns.length + (expandable ? 1 : 0)}
                className="h-[200px] text-center text-xl font-medium text-muted-foreground"
              >
                {empty ?? messages.dataTable.empty}
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => {
              const cells = row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id} className={cellClass(cell.column)} style={columnStyles.get(cell.column.id)}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ));
              return renderExpandedRow ? (
                <ExpandableRow
                  key={row.id}
                  canExpand={row.getCanExpand()}
                  expanded={row.getIsExpanded()}
                  onToggle={row.getToggleExpandedHandler()}
                  renderDetails={() => renderExpandedRow(row.original)}
                  colSpan={visibleColumns.length + 1}
                  detailsWidth={startColumns.length || endColumns.length ? containerWidth : undefined}
                  controlClassName={pinnedCellClass(expansionColumnId)}
                  controlStyle={columnStyles.get(expansionColumnId)}
                >
                  {cells}
                </ExpandableRow>
              ) : (
                <TableRow key={row.id}>{cells}</TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
      {hidePagination ? null : (
        <Pagination
          label={paginationLabel}
          pageIndex={shownPagination.pageIndex}
          pageSize={paginationState.pageSize}
          rowCount={matchedCount}
          pageSizeOptions={pageSizeOptions}
          onPageIndexChange={(pageIndex) => handlePaginationChange({ ...paginationState, pageIndex })}
          onPageSizeChange={(pageSize) => handlePaginationChange({ pageIndex: 0, pageSize })}
        />
      )}
    </div>
  );
}

function DataTableRowActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    // Opacity rather than visibility: a visibility-hidden button cannot receive focus, so
    // keyboard users could never reach the actions to reveal them.
    <div
      className={cn('opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100', className)}
      {...props}
      data-slot="data-table-row-actions"
    />
  );
}

export {
  createDataTableColumnHelper,
  DataTable,
  dataTableFeatures,
  DataTableRowActions,
  type DataTableColumnDef,
  type DataTableFeatures,
};
