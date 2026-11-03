import { useLayoutEffect, useRef, useState } from 'react';

/** Measure the rendered colgroup: table layout may distribute spare width beyond column.size. */
export function useTableLayout(columnKey: string) {
  const tableRef = useRef<HTMLTableElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState({ widths: {} as Record<string, number>, start: false, end: false, rtl: false });

  useLayoutEffect(() => {
    const table = tableRef.current;
    const container = containerRef.current;
    if (!table || !container) return;
    const measure = () => {
      const widths = Object.fromEntries(
        [...table.querySelectorAll<HTMLTableColElement>('col[data-column-id]')].map((col) => [
          col.dataset.columnId!,
          col.getBoundingClientRect().width,
        ])
      );
      const offset = Math.abs(container.scrollLeft);
      const next = {
        widths,
        start: offset > 1,
        end: container.scrollWidth - container.clientWidth - offset > 1,
        rtl: getComputedStyle(container).direction === 'rtl',
      };
      setLayout((previous) => (JSON.stringify(previous) === JSON.stringify(next) ? previous : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(table);
    container.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      container.removeEventListener('scroll', measure);
    };
  }, [columnKey]);

  return { tableRef, containerRef, ...layout };
}
