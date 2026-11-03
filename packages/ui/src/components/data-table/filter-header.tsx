'use client';

import { Button } from '@/components/button/button';
import type { DataTableFeatures } from '@/components/data-table/data-table';
import { Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/menu/menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/popover/popover';
import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import type { Column, RowData } from '@tanstack/react-table';
import { Funnel } from 'lucide-react';
import type { ReactNode } from 'react';
import { useRef, useState } from 'react';

export interface DataTableColumnFilterOption {
  value: string;
  label: ReactNode;
  /** Shown at the end of the option, for example how many rows have this value. */
  count?: number;
}

export interface DataTableFilterPanelProps {
  /** Current choices, including uncommitted edits when applyOn is `close`. */
  value: string[];
  onValueChange: (value: string[]) => void;
  reset: () => void;
  close: () => void;
}

export interface DataTableColumnFilter {
  /** Names the filter for assistive technology, for example `Status`. */
  label: string;
  options?: DataTableColumnFilterOption[];
  /** Render arbitrary grouped controls in a Popover instead of the standard checkbox menu. */
  render?: (props: DataTableFilterPanelProps) => ReactNode;
  /** Classes for the custom panel surface, for example a compact, unpadded grouped list. */
  contentClassName?: string;
  /** Defaults to immediate updates. `close` keeps a draft until dismissal (including Escape). */
  applyOn?: 'change' | 'close';
  onOpenChange?: (open: boolean) => void;
  /**
   * The values that are checked while the column has no filter, for a filter whose unfiltered state is "every
   * value", so that what is checked agrees with the rows on screen. A column with a default never has nothing
   * checked: the last checked value cannot be unchecked, and Reset checks the default again.
   */
  defaultValue?: string[];
}

export interface FilterHeaderProps<TData extends RowData, TValue> {
  column: Column<DataTableFeatures, TData, TValue>;
  filter: DataTableColumnFilter;
}

// A funnel in the header of a column that opens the values to choose from. Several values of one column are
// any of them, and the filters of different columns all apply, so they are an AND.
function FilterHeader<TData extends RowData, TValue>({ column, filter }: FilterHeaderProps<TData, TValue>) {
  const messages = useMessages();
  const filterValue = column.getFilterValue() as string[] | undefined;
  const committed = filterValue?.length ? filterValue : (filter.defaultValue ?? []);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);
  const pending = useRef<{ value: string[]; dirty: boolean }>({ value: [], dirty: false });
  const deferred = filter.applyOn === 'close';
  const chosen = deferred && open ? draft : committed;
  const required = filter.defaultValue !== undefined;
  const normalize = (next: string[]) => {
    const isDefault = required && equalValues(filter.defaultValue!, next);
    return next.length > 0 && !isDefault ? next : undefined;
  };
  const commit = (next: string[]) => {
    const normalized = normalize(next);
    if (!equalValues(normalized ?? [], filterValue ?? [])) column.setFilterValue(normalized);
  };
  const change = (next: string[]) => {
    if (required && next.length === 0) return;
    if (deferred) {
      pending.current = { value: next, dirty: true };
      setDraft(next);
    } else {
      commit(next);
    }
  };
  const changeOpen = (next: boolean) => {
    if (next) {
      pending.current = { value: committed, dirty: false };
      setDraft(committed);
    } else if (deferred && pending.current.dirty) {
      commit(pending.current.value);
      pending.current.dirty = false;
    }
    setOpen(next);
    filter.onOpenChange?.(next);
  };
  const reset = () => change(filter.defaultValue ?? []);
  const indicated = deferred && open ? normalize(draft) : filterValue;
  const active = Boolean(indicated?.length);
  const trigger = (
    <Button
      variant="ghost"
      size="icon"
      className="size-6"
      aria-label={
        active
          ? messages.dataTable.filterActive({ label: filter.label, count: indicated!.length })
          : messages.dataTable.filter({ label: filter.label })
      }
    />
  );
  const icon = (
    <Funnel aria-hidden="true" className={active ? 'text-primary-text fill-current' : 'text-muted-foreground'} />
  );

  if (filter.render) {
    return (
      <Popover open={open} onOpenChange={changeOpen}>
        <PopoverTrigger render={trigger}>{icon}</PopoverTrigger>
        <PopoverContent
          aria-label={messages.dataTable.filter({ label: filter.label })}
          className={cn('max-h-80 overflow-y-auto', filter.contentClassName)}
        >
          {/* The render prop receives event handlers; their draft ref is only read/written on interaction. */}
          {
            // eslint-disable-next-line react-hooks/refs
            filter.render({ value: chosen, onValueChange: change, reset, close: () => changeOpen(false) })
          }
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Menu open={open} onOpenChange={changeOpen}>
      <MenuTrigger render={trigger}>{icon}</MenuTrigger>
      <MenuContent align="start" className="min-w-48 max-h-80 overflow-y-auto">
        {filter.options?.map((option) => (
          <MenuCheckboxItem
            key={option.value}
            checked={chosen.includes(option.value)}
            disabled={required && chosen.length === 1 && chosen.includes(option.value)}
            onCheckedChange={(on) =>
              change(on ? [...chosen, option.value] : chosen.filter((value) => value !== option.value))
            }
          >
            {option.label}
            {option.count !== undefined && <span className="ml-auto pl-4 text-muted-foreground">{option.count}</span>}
          </MenuCheckboxItem>
        ))}
        <MenuSeparator />
        <MenuItem disabled={normalize(chosen) === undefined} onClick={reset}>
          {messages.dataTable.resetFilter}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

function equalValues(a: string[], b: string[]) {
  return a.length === b.length && a.every((value) => b.includes(value));
}

export { FilterHeader };
