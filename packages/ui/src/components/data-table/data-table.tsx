'use client';

import { Button } from '@/components/button/button';
import { FilterHeader, type DataTableColumnFilter } from '@/components/data-table/filter-header';
import { SortHeader } from '@/components/data-table/sort-header';
import { useTableLayout } from '@/components/data-table/use-table-layout';
import { DEFAULT_PAGE_SIZE_OPTIONS, Pagination } from '@/components/pagination/pagination';
import { Skeleton } from '@/components/skeleton/skeleton';
import { Spinner } from '@/components/spinner/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/table/table';
import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import type {
  Column,
  ColumnDef,
  ColumnPinningState,
  ExpandedState,
  Row,
  ColumnFiltersState,
  PaginationState,
  RowData,
  SortingState,
  TableFeatures,
} from '@tanstack/react-table';
import {
  columnFilteringFeature,
  columnPinningFeature,
  columnSizingFeature,
  rowExpandingFeature,
  constructFilterFn,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { Minus, Plus } from 'lucide-react';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { Fragment, useEffect, useId, useState } from 'react';

const LOADING_ROW_COUNT = 4;

// A row matches a filter column when its value is any of the chosen values, which are strings.
const filterFn_oneOf = constructFilterFn<TableFeatures, RowData>({
  filter: (value, chosen: string[]) => chosen.includes(String(value)),
  autoRemove: (chosen) => !Array.isArray(chosen) || chosen.length === 0,
});

const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  columnPinningFeature,
  columnSizingFeature,
  rowExpandingFeature,
  rowSortingFeature,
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
    /**
     * Puts a multi select filter in the header of this column. The filter value is the list of chosen values, so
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
  /** Logical edges: `end` pins Actions to the right in an LTR layout. */
  columnPinning?: ColumnPinningState;
  defaultColumnPinning?: ColumnPinningState;
  onColumnPinningChange?: (pinning: ColumnPinningState) => void;
  /** Full-width details below the parent, without adding to the pagination count. */
  renderExpandedRow?: (row: Row<DataTableFeatures, TData>) => ReactNode;
  getRowCanExpand?: (row: Row<DataTableFeatures, TData>) => boolean;
  expanded?: ExpandedState;
  defaultExpanded?: ExpandedState;
  onExpandedChange?: (expanded: ExpandedState) => void;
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
  /** Shows a busy overlay while retaining rows and expanded details. `loading` takes precedence. */
  refreshing?: boolean;
  /** Omit repeated headers in successive table groups. */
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
  columnPinning,
  defaultColumnPinning,
  onColumnPinningChange,
  renderExpandedRow,
  getRowCanExpand,
  expanded,
  defaultExpanded,
  onExpandedChange,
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
  refreshing,
  showHeader = true,
  empty,
  toolbar,
  className,
}: DataTableProps<TData>) {
  const messages = useMessages();
  const instanceId = useId();
  const [internalPinning, setInternalPinning] = useState<ColumnPinningState>(
    defaultColumnPinning ?? { start: [], end: [] }
  );
  const pinningState = columnPinning ?? internalPinning;
  const [internalExpanded, setInternalExpanded] = useState<ExpandedState>(defaultExpanded ?? {});
  const expandedState = expanded ?? internalExpanded;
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
      sorting: sortingState,
      columnFilters: filtersState,
      pagination: shownPagination,
      columnPinning: pinningState,
      expanded: expandedState,
    },
    onColumnPinningChange: (updater) => {
      const next = typeof updater === 'function' ? updater(pinningState) : updater;
      if (columnPinning === undefined) setInternalPinning(next);
      onColumnPinningChange?.(next);
    },
    getRowCanExpand: (row) => Boolean(renderExpandedRow) && (getRowCanExpand?.(row) ?? true),
    onExpandedChange: (updater) => {
      const next = typeof updater === 'function' ? updater(expandedState) : updater;
      if (expanded === undefined) setInternalExpanded(next);
      onExpandedChange?.(next);
    },
    autoResetExpanded: false,
    manualExpanding: true,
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
  const { tableRef, containerRef, ...layout } = useTableLayout(
    JSON.stringify([sized, Boolean(renderExpandedRow), visibleColumns.map((column) => [column.id, column.getSize()])])
  );
  const columnWidth = (column: Column<DataTableFeatures, TData>) => layout.widths[column.id] ?? column.getSize();
  const columnStyle = (column: Column<DataTableFeatures, TData>): CSSProperties | undefined => {
    const side = column.getIsPinned();
    if (!side) return undefined;
    const region = side === 'start' ? startColumns : endColumns;
    const index = region.findIndex((item) => item.id === column.id);
    const offset = (side === 'start' ? region.slice(0, index) : region.slice(index + 1)).reduce(
      (sum, item) => sum + columnWidth(item),
      0
    );
    const edge = side === 'start' ? index === region.length - 1 : index === 0;
    const shadow = edge && layout[side];
    const shadowDirection = (side === 'start') !== layout.rtl ? 1 : -1;
    return {
      position: 'sticky',
      [side === 'start' ? 'insetInlineStart' : 'insetInlineEnd']: offset,
      zIndex: 1,
      '--data-table-shadow': shadow
        ? `inset ${shadowDirection * 10}px 0 8px -8px color-mix(in srgb, var(--color-foreground) 7%, transparent)`
        : 'none',
      '--data-table-shadow-start': side === 'start' ? '100%' : '-30px',
    } as CSSProperties;
  };
  const cellClass = (column: Column<DataTableFeatures, TData>, header = false) =>
    cn(
      sized && '[overflow-wrap:anywhere]',
      // A separate strip joins the row edges without the rounded gaps of a shadow on each cell.
      column.getIsPinned() &&
        "after:pointer-events-none after:absolute after:top-0 after:-bottom-px after:start-[var(--data-table-shadow-start)] after:w-[30px] after:shadow-[var(--data-table-shadow)] after:content-['']",
      column.getIsPinned() && !header && 'bg-background group-hover/row:bg-muted',
      column.columnDef.meta?.className
    );
  const columnCount = visibleColumns.length + (renderExpandedRow ? 1 : 0);

  return (
    <div className={cn('w-full min-w-0', className)} data-slot="data-table">
      {toolbar ? (
        <div className="flex justify-end gap-2 pb-3" data-slot="data-table-toolbar">
          {toolbar}
        </div>
      ) : null}
      <div className="relative" data-slot="data-table-content" aria-busy={Boolean(loading || refreshing)}>
        <Table
          ref={tableRef}
          containerRef={containerRef}
          containerClassName={refreshing && !loading ? 'opacity-30' : undefined}
          className={
            sized ? 'table-fixed border-separate border-spacing-0 [&_tr>*]:border-b [&_tr>*]:border-border' : undefined
          }
          style={sized ? { minWidth: table.getTotalSize() + (renderExpandedRow ? 48 : 0) } : undefined}
        >
          {sized && (
            <colgroup>
              {renderExpandedRow && <col style={{ width: 48 }} />}
              {visibleColumns.map((column) => (
                <col key={column.id} data-column-id={column.id} style={{ width: column.getSize() }} />
              ))}
            </colgroup>
          )}
          {showHeader && (
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {renderExpandedRow && (
                    <TableHead className="w-12 px-2">
                      <span className="sr-only">{messages.dataTable.expandRow}</span>
                    </TableHead>
                  )}
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    const sorted = canSort ? header.column.getIsSorted() : false;
                    const ariaSort = sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined;
                    const filter = header.column.columnDef.meta?.filter;
                    const content = flexRender(header.column.columnDef.header, header.getContext());
                    const title = canSort ? <SortHeader column={header.column}>{content}</SortHeader> : content;

                    return (
                      <TableHead
                        key={header.id}
                        colSpan={header.colSpan}
                        className={cellClass(header.column, true)}
                        style={columnStyle(header.column)}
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
          )}
          <TableBody>
            {loading ? (
              Array.from({ length: LOADING_ROW_COUNT }).map((_, rowIndex) => (
                <TableRow key={`skeleton-${rowIndex}`} className="h-14">
                  {renderExpandedRow && <TableCell className="px-2" />}
                  {visibleColumns.map((column) => (
                    <TableCell key={column.id} className={cellClass(column)} style={columnStyle(column)}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  className="h-[200px] text-center text-xl font-medium text-muted-foreground"
                >
                  {empty ?? messages.dataTable.empty}
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => {
                const isExpanded = row.getCanExpand() && row.getIsExpanded();
                const detailId = `${instanceId}-detail-${encodeURIComponent(row.id)}`;
                return (
                  <Fragment key={row.id}>
                    <TableRow>
                      {renderExpandedRow && (
                        <TableCell className="w-12 px-3">
                          {row.getCanExpand() && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="flex size-6"
                              aria-label={isExpanded ? messages.dataTable.collapseRow : messages.dataTable.expandRow}
                              aria-expanded={isExpanded}
                              aria-controls={isExpanded ? detailId : undefined}
                              onClick={row.getToggleExpandedHandler()}
                            >
                              <span className="flex size-4 items-center justify-center rounded-sm border border-input bg-background text-muted-foreground">
                                {isExpanded ? (
                                  <Minus aria-hidden="true" className="size-3" />
                                ) : (
                                  <Plus aria-hidden="true" className="size-3" />
                                )}
                              </span>
                            </Button>
                          )}
                        </TableCell>
                      )}
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className={cellClass(cell.column)} style={columnStyle(cell.column)}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                    {isExpanded && (
                      <TableRow id={detailId}>
                        <TableCell colSpan={columnCount} className="bg-foreground/[0.02]">
                          {renderExpandedRow?.(row)}
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
        {refreshing && !loading && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center bg-foreground/[0.03]"
            data-slot="data-table-refreshing"
          >
            <Spinner className="text-primary-text" />
          </div>
        )}
      </div>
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
