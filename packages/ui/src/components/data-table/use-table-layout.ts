'use client';

import { cn } from '@/lib/cn';
import type { CSSProperties } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';

interface LayoutColumn {
  id: string;
  getSize: () => number;
}

/** Measure the rendered colgroup: table layout may distribute spare width beyond column.size. */
export function useTableLayout(columnKey: string, startColumns: LayoutColumn[], endColumns: LayoutColumn[]) {
  const tableRef = useRef<HTMLTableElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState({
    widths: {} as Record<string, number>,
    start: false,
    end: false,
    rtl: false,
    containerWidth: 0,
  });

  useLayoutEffect(() => {
    const table = tableRef.current;
    const container = containerRef.current;
    if (!table || !container) return;
    const scrollEdges = () => {
      const offset = Math.abs(container.scrollLeft);
      return { start: offset > 1, end: container.scrollWidth - container.clientWidth - offset > 1 };
    };
    const updateScrollEdges = () => {
      const edges = scrollEdges();
      setLayout((previous) =>
        previous.start === edges.start && previous.end === edges.end ? previous : { ...previous, ...edges }
      );
    };
    const measure = () => {
      const widths = Object.fromEntries(
        [...table.querySelectorAll<HTMLTableColElement>('col[data-column-id]')].map((col) => [
          col.dataset.columnId!,
          col.getBoundingClientRect().width,
        ])
      );
      const containerWidth = container.clientWidth;
      const edges = scrollEdges();
      const rtl = getComputedStyle(container).direction === 'rtl';
      setLayout((previous) => {
        const sameWidths =
          Object.keys(previous.widths).length === Object.keys(widths).length &&
          Object.entries(widths).every(([id, width]) => previous.widths[id] === width);
        return sameWidths &&
          previous.start === edges.start &&
          previous.end === edges.end &&
          previous.rtl === rtl &&
          previous.containerWidth === containerWidth
          ? previous
          : { widths, ...edges, rtl, containerWidth };
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(table);
    container.addEventListener('scroll', updateScrollEdges, { passive: true });
    return () => {
      observer.disconnect();
      container.removeEventListener('scroll', updateScrollEdges);
    };
  }, [columnKey]);

  // The supplied regions contain only leaves, so group headers never receive sticky styles.
  const columnStyles = new Map<string, CSSProperties>();
  for (const side of ['start', 'end'] as const) {
    const region = side === 'start' ? startColumns : [...endColumns].reverse();
    let offset = 0;
    for (const [index, column] of region.entries()) {
      const shadow = index === region.length - 1 && layout[side];
      const shadowDirection = (side === 'start') !== layout.rtl ? 1 : -1;
      columnStyles.set(column.id, {
        position: 'sticky',
        [side === 'start' ? 'insetInlineStart' : 'insetInlineEnd']: offset,
        zIndex: 1,
        '--data-table-shadow': shadow
          ? `inset ${shadowDirection * 10}px 0 8px -8px color-mix(in srgb, var(--color-foreground) 7%, transparent)`
          : 'none',
        '--data-table-shadow-start': side === 'start' ? '100%' : '-30px',
      } as CSSProperties);
      offset += layout.widths[column.id] ?? column.getSize();
    }
  }
  const cellClass = (columnId: string, header = false) =>
    columnStyles.has(columnId)
      ? cn(
          // A separate strip joins the row edges without the rounded gaps of a shadow on each cell.
          "after:pointer-events-none after:absolute after:top-0 after:-bottom-px after:start-[var(--data-table-shadow-start)] after:w-[30px] after:shadow-[var(--data-table-shadow)] after:content-['']",
          !header &&
            'bg-background group-hover/row:bg-[color-mix(in_srgb,var(--color-muted)_50%,var(--color-background))]'
        )
      : undefined;

  return { tableRef, containerRef, containerWidth: layout.containerWidth, columnStyles, cellClass };
}
