'use client';

import type { DataTableFeatures } from '@/components/data-table/data-table';
import { cn } from '@/lib/cn';
import type { Column, RowData } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import type { ReactNode } from 'react';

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
        'inline-flex items-center gap-1 outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
        sorted ? 'text-foreground' : 'text-muted-foreground'
      )}
    >
      {children}
      <Icon className="size-3.5" />
    </button>
  );
}

export { SortHeader };
