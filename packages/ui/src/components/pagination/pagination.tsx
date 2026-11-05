'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/select/select';
import { useLocale, useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

/**
 * Page buttons to render: page indexes (0-based) and 'ellipsis' markers, mirroring
 * react-paginate with pageRangeDisplayed=2 and one page kept at each edge. The window is 3
 * consecutive pages centered on `pageIndex`, shifted to stay in range at the edges. The first
 * and last pages are always shown; a single page between the window and an edge is shown
 * directly instead of collapsing it behind an ellipsis.
 */
export function getPageItems(pageIndex: number, pageCount: number): Array<number | 'ellipsis'> {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index);

  let start = pageIndex - 1;
  let end = pageIndex + 1;
  if (start < 0) {
    start = 0;
    end = 2;
  } else if (end > pageCount - 1) {
    end = pageCount - 1;
    start = pageCount - 3;
  }

  const shown = new Set<number>([0, pageCount - 1]);
  for (let page = start; page <= end; page++) shown.add(page);
  const sortedPages = Array.from(shown).sort((a, b) => a - b);

  const items: Array<number | 'ellipsis'> = [];
  for (const [index, page] of sortedPages.entries()) {
    if (index > 0) {
      const gap = page - sortedPages[index - 1];
      if (gap === 2) items.push(page - 1);
      else if (gap > 2) items.push('ellipsis');
    }
    items.push(page);
  }
  return items;
}

interface PaginationBaseProps {
  pageIndex: number;
  pageSize: number;
  /** @default [10, 20, 50, 100] */
  pageSizeOptions?: number[];
  onPageIndexChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  /** Accessible name of the navigation region; give each pagination on a page its own name. */
  label?: string;
  className?: string;
}

/**
 * A list with a known total: the range, a window of page numbers, Previous and Next, and the page size.
 * Renders nothing when `rowCount` is 0, matching the legacy footer's `total > 0` guard.
 */
export interface PaginationProps extends PaginationBaseProps {
  rowCount: number;
  hasNextPage?: never;
}

/**
 * A list read by position, which has no total and cannot jump to a page. Shows the current page, Previous and Next, and the page
 * size, and neither the range nor page numbers. `hasNextPage` says whether a page follows the current one. It renders for an empty
 * page too, so the person can still step back.
 */
export interface PaginationByPositionProps extends PaginationBaseProps {
  hasNextPage: boolean;
  rowCount?: never;
}

export function Pagination(props: PaginationProps | PaginationByPositionProps) {
  return props.hasNextPage === undefined ? <PaginationWithTotal {...props} /> : <PaginationByPosition {...props} />;
}

function PaginationByPosition({
  pageIndex,
  pageSize,
  hasNextPage,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onPageIndexChange,
  onPageSizeChange,
  label,
  className,
}: PaginationByPositionProps) {
  const messages = useMessages();
  const locale = useLocale();
  const formatter = new Intl.NumberFormat(locale);

  return (
    <div className={cn('flex h-11 items-center justify-between px-[22px] py-3', className)} data-slot="pagination">
      <span className="text-sm text-foreground">
        {messages.pagination.page({ page: formatter.format(pageIndex + 1) })}
      </span>
      <nav
        aria-label={label ?? messages.pagination.label}
        className="flex items-center gap-1.5"
        data-slot="pagination-nav"
      >
        <PageStepButton
          direction="previous"
          disabled={pageIndex <= 0}
          onClick={() => onPageIndexChange(pageIndex - 1)}
        />
        <PageStepButton direction="next" disabled={!hasNextPage} onClick={() => onPageIndexChange(pageIndex + 1)} />
        <PageSizeSelect pageSize={pageSize} pageSizeOptions={pageSizeOptions} onPageSizeChange={onPageSizeChange} />
      </nav>
    </div>
  );
}

function PaginationWithTotal({
  pageIndex,
  pageSize,
  rowCount,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onPageIndexChange,
  onPageSizeChange,
  label,
  className,
}: PaginationProps) {
  const messages = useMessages();
  const locale = useLocale();

  if (rowCount === 0) return null;

  const formatter = new Intl.NumberFormat(locale);
  const pageCount = Math.ceil(rowCount / pageSize);
  // A controlled parent may still pass an out-of-range page for one render after rowCount
  // shrinks; show the last page until the correction arrives.
  const currentPage = Math.min(pageIndex, pageCount - 1);
  const from = currentPage * pageSize + 1;
  const to = Math.min(rowCount, (currentPage + 1) * pageSize);
  const pageItems = getPageItems(currentPage, pageCount);
  return (
    <div className={cn('flex h-11 items-center justify-between px-[22px] py-3', className)} data-slot="pagination">
      <div>
        <span className="text-sm text-muted-foreground">{messages.pagination.results}</span>
        <span className="ml-2.5 text-sm text-foreground">
          {messages.pagination.range({
            from: formatter.format(from),
            to: formatter.format(to),
            total: formatter.format(rowCount),
          })}
        </span>
      </div>
      <nav
        aria-label={label ?? messages.pagination.label}
        className="flex items-center gap-1.5"
        data-slot="pagination-nav"
      >
        <PageStepButton
          direction="previous"
          disabled={currentPage <= 0}
          onClick={() => onPageIndexChange(currentPage - 1)}
        />
        {pageItems.map((item, index) =>
          item === 'ellipsis' ? (
            <span
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="flex size-6 items-center justify-center text-sm text-muted-foreground"
              data-slot="pagination-ellipsis"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              // The name carries the number exactly as the button shows it, so the visible text is part of it.
              aria-label={messages.pagination.page({ page: String(item + 1) })}
              aria-current={item === currentPage ? 'page' : undefined}
              onClick={() => onPageIndexChange(item)}
              className={cn(
                'size-6 rounded-sm text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                item === currentPage ? 'bg-primary text-primary-foreground' : 'hover:bg-accent-hover'
              )}
              data-slot="pagination-page"
            >
              {item + 1}
            </button>
          )
        )}
        <PageStepButton
          direction="next"
          disabled={currentPage >= pageCount - 1}
          onClick={() => onPageIndexChange(currentPage + 1)}
        />
        <PageSizeSelect pageSize={pageSize} pageSizeOptions={pageSizeOptions} onPageSizeChange={onPageSizeChange} />
      </nav>
    </div>
  );
}

function PageStepButton({
  direction,
  disabled,
  onClick,
}: {
  direction: 'previous' | 'next';
  disabled: boolean;
  onClick: () => void;
}) {
  const messages = useMessages();
  const Icon = direction === 'previous' ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={messages.pagination[direction]}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex size-6 items-center justify-center rounded-sm border border-input outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
        disabled && 'cursor-not-allowed opacity-50'
      )}
      data-slot={`pagination-${direction}`}
    >
      <Icon className="size-3.5" />
    </button>
  );
}

function PageSizeSelect({
  pageSize,
  pageSizeOptions,
  onPageSizeChange,
}: {
  pageSize: number;
  pageSizeOptions: number[];
  onPageSizeChange: (pageSize: number) => void;
}) {
  const messages = useMessages();
  const locale = useLocale();
  const formatter = new Intl.NumberFormat(locale);
  // A pageSize outside the configured options (e.g. from `defaultPagination`) must still show in
  // the trigger and the list, or the Select would render blank.
  const options = pageSizeOptions.includes(pageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, pageSize].sort((a, b) => a - b);
  return (
    <Select
      items={pageSizeItems(options, messages, formatter)}
      value={String(pageSize)}
      onValueChange={(value) => onPageSizeChange(Number(value))}
    >
      <SelectTrigger size="sm" className="w-[110px]" aria-label={messages.pagination.pageSizeLabel}>
        <SelectValue className="flex-1 text-center" />
      </SelectTrigger>
      <SelectContent>
        {options.map((size) => (
          <SelectItem key={size} value={String(size)}>
            {messages.pagination.pageSize({ size: formatter.format(size) })}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function pageSizeItems(
  pageSizeOptions: number[],
  messages: ReturnType<typeof useMessages>,
  formatter: Intl.NumberFormat
): Record<string, string> {
  return Object.fromEntries(
    pageSizeOptions.map((size) => [String(size), messages.pagination.pageSize({ size: formatter.format(size) })])
  );
}
