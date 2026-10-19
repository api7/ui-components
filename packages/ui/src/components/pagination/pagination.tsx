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

export interface PaginationProps {
  pageIndex: number;
  pageSize: number;
  rowCount: number;
  /** @default [10, 20, 50, 100] */
  pageSizeOptions?: number[];
  onPageIndexChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  /** Accessible name of the navigation region; give each pagination on a page its own name. */
  label?: string;
  className?: string;
}

/** Renders nothing when `rowCount` is 0, matching the legacy footer's `total > 0` guard. */
export function Pagination({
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
  // A pageSize outside the configured options (e.g. from `defaultPagination`) must still show in
  // the trigger and the list, or the Select would render blank.
  const effectivePageSizeOptions = pageSizeOptions.includes(pageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, pageSize].sort((a, b) => a - b);

  return (
    <div
      className={cn('asu:flex asu:h-11 asu:items-center asu:justify-between asu:px-[22px] asu:py-3', className)}
      data-slot="pagination"
    >
      <div>
        <span className="asu:text-sm asu:text-muted-foreground">{messages.pagination.results}</span>
        <span className="asu:ml-2.5 asu:text-sm asu:text-foreground">
          {messages.pagination.range({
            from: formatter.format(from),
            to: formatter.format(to),
            total: formatter.format(rowCount),
          })}
        </span>
      </div>
      <nav
        aria-label={label ?? messages.pagination.label}
        className="asu:flex asu:items-center asu:gap-1.5"
        data-slot="pagination-nav"
      >
        <button
          type="button"
          aria-label={messages.pagination.previous}
          disabled={currentPage <= 0}
          onClick={() => onPageIndexChange(currentPage - 1)}
          className={cn(
            'asu:flex asu:size-6 asu:items-center asu:justify-center asu:rounded-sm asu:border asu:border-border asu:outline-none asu:focus-visible:ring-2 asu:focus-visible:ring-ring/40',
            currentPage <= 0 && 'asu:cursor-not-allowed asu:opacity-50'
          )}
          data-slot="pagination-previous"
        >
          <ChevronLeft className="asu:size-3.5" />
        </button>
        {pageItems.map((item, index) =>
          item === 'ellipsis' ? (
            <span
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="asu:flex asu:size-6 asu:items-center asu:justify-center asu:text-sm asu:text-muted-foreground"
              data-slot="pagination-ellipsis"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-label={messages.pagination.page({ page: formatter.format(item + 1) })}
              aria-current={item === currentPage ? 'page' : undefined}
              onClick={() => onPageIndexChange(item)}
              className={cn(
                'asu:size-6 asu:rounded-sm asu:text-sm asu:outline-none asu:focus-visible:ring-2 asu:focus-visible:ring-ring/40',
                item === currentPage ? 'asu:bg-primary asu:text-primary-foreground' : 'asu:hover:bg-accent-hover'
              )}
              data-slot="pagination-page"
            >
              {item + 1}
            </button>
          )
        )}
        <button
          type="button"
          aria-label={messages.pagination.next}
          disabled={currentPage >= pageCount - 1}
          onClick={() => onPageIndexChange(currentPage + 1)}
          className={cn(
            'asu:flex asu:size-6 asu:items-center asu:justify-center asu:rounded-sm asu:border asu:border-border asu:outline-none asu:focus-visible:ring-2 asu:focus-visible:ring-ring/40',
            currentPage >= pageCount - 1 && 'asu:cursor-not-allowed asu:opacity-50'
          )}
          data-slot="pagination-next"
        >
          <ChevronRight className="asu:size-3.5" />
        </button>
        <Select
          items={pageSizeItems(effectivePageSizeOptions, messages, formatter)}
          value={String(pageSize)}
          onValueChange={(value) => onPageSizeChange(Number(value))}
        >
          <SelectTrigger size="sm" className="asu:w-[110px]" aria-label={messages.pagination.pageSizeLabel}>
            <SelectValue className="asu:flex-1 asu:text-center" />
          </SelectTrigger>
          <SelectContent>
            {effectivePageSizeOptions.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {messages.pagination.pageSize({ size: formatter.format(size) })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </nav>
    </div>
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
