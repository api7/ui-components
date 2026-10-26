'use client';

import { FilterHeader, type DataTableColumnFilter } from '@/components/data-table/filter-header';
import { SortHeader } from '@/components/data-table/sort-header';
import { DEFAULT_PAGE_SIZE_OPTIONS, Pagination } from '@/components/pagination/pagination';
import { Skeleton } from '@/components/skeleton/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/table/table';
import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import type {
  ColumnDef,
  ColumnFiltersState,
  PaginationState,
  RowData,
  SortingState,
  TableFeatures,
} from '@tanstack/react-table';
import {
  columnFilteringFeature,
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
import type { ComponentProps, ReactNode } from 'react';
import { useEffect, useState } from 'react';

const LOADING_ROW_COUNT = 4;

// A row matches a filter column when its value is any of the chosen values, which are strings.
const filterFn_oneOf = constructFilterFn<TableFeatures, RowData>({
  filter: (value, chosen: string[]) => chosen.includes(String(value)),
  autoRemove: (chosen) => !Array.isArray(chosen) || chosen.length === 0,
});

const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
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
  empty,
  toolbar,
  className,
}: DataTableProps<TData>) {
  const messages = useMessages();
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
    state: { sorting: sortingState, columnFilters: filtersState, pagination: shownPagination },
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

  return (
    <div className={cn('asu:w-full', className)} data-slot="data-table">
      {toolbar ? (
        <div className="asu:flex asu:justify-end asu:gap-2 asu:pb-3" data-slot="data-table-toolbar">
          {toolbar}
        </div>
      ) : null}
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const canSort = header.column.getCanSort();
                const sorted = canSort ? header.column.getIsSorted() : false;
                const ariaSort = sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined;
                const filter = header.column.columnDef.meta?.filter;
                const content = flexRender(header.column.columnDef.header, header.getContext());
                const title = canSort ? <SortHeader column={header.column}>{content}</SortHeader> : content;

                return (
                  <TableHead key={header.id} className={header.column.columnDef.meta?.className} aria-sort={ariaSort}>
                    {header.isPlaceholder ? null : filter ? (
                      <div className="asu:flex asu:items-center asu:gap-1">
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
        <TableBody>
          {loading ? (
            Array.from({ length: LOADING_ROW_COUNT }).map((_, rowIndex) => (
              <TableRow key={`skeleton-${rowIndex}`} className="asu:h-14">
                {table.getVisibleLeafColumns().map((column) => (
                  <TableCell key={column.id}>
                    <Skeleton className="asu:h-4 asu:w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : table.getRowModel().rows.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={table.getVisibleLeafColumns().length}
                className="asu:h-[200px] asu:text-center asu:text-xl asu:font-medium asu:text-muted-foreground"
              >
                {empty ?? messages.dataTable.empty}
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className={cell.column.columnDef.meta?.className}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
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
      className={cn('asu:opacity-0 asu:group-hover/row:opacity-100 asu:group-focus-within/row:opacity-100', className)}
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
