'use client';

import type { Column, RowData } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { DataTableFeatures } from '@/components/data-table/data-table';

export interface SortHeaderProps<TData extends RowData, TValue> {
  column: Column<DataTableFeatures, TData, TValue>;
  children: ReactNode;
}

function SortHeader<TData extends RowData, TValue>({ column, children }: SortHeaderProps<TData, TValue>) {
  const sorted = column.getIsSorted();
  const Icon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ChevronsUpDown;

  return (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      className={cn(
        'asu:inline-flex asu:items-center asu:gap-1 asu:outline-none asu:focus-visible:ring-2 asu:focus-visible:ring-ring/40',
        sorted ? 'asu:text-foreground' : 'asu:text-muted-foreground',
      )}
    >
      {children}
      <Icon className="asu:size-3.5" />
    </button>
  );
}

export { SortHeader };
