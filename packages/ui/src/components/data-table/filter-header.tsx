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
  /** Updates the selection, or only the draft when applyOn is `close`. */
  onValueChange: (value: string[]) => void;
  /** Restores defaultValue or clears the selection, following the same commit timing. */
  reset: () => void;
  /** Closes the panel and commits a changed draft once when applyOn is `close`. */
  close: () => void;
}

interface DataTableColumnFilterBase {
  /** Names the filter for assistive technology, for example `Status`. */
  label: string;
  /** Classes for the custom panel surface, for example a compact, unpadded grouped list. */
  contentClassName?: string;
  /** Defaults to immediate updates. `close` keeps a draft until dismissal (including Escape). */
  applyOn?: 'change' | 'close';
  onOpenChange?: (open: boolean) => void;
  /**
   * The values that are checked while the column has no filter, for a filter whose unfiltered state is "every
   * value", so that what is checked agrees with the rows on screen. A column with nonempty defaults never has nothing
   * checked: the last checked value cannot be unchecked, and Reset checks the default again.
   */
  defaultValue?: string[];
}

export type DataTableColumnFilter = DataTableColumnFilterBase &
  (
    | { options: DataTableColumnFilterOption[]; render?: never }
    | {
        /** Custom controls in a Popover, sharing the column's selection and commit timing. */
        render: (props: DataTableFilterPanelProps) => ReactNode;
        options?: never;
      }
  );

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
  const [draft, setDraft] = useState<string[]>();
  // Event handlers can change and close together before React renders the next draft.
  const pending = useRef<string[] | undefined>(undefined);
  const deferred = filter.applyOn === 'close';
  const chosen = deferred && open ? (draft ?? committed) : committed;
  const required = Boolean(filter.defaultValue?.length);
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
      pending.current = next;
      setDraft(next);
    } else {
      commit(next);
    }
  };
  const changeOpen = (next: boolean) => {
    if (next === open) return;
    if (next) {
      pending.current = undefined;
      setDraft(undefined);
    } else if (deferred && pending.current !== undefined) {
      commit(pending.current);
      pending.current = undefined;
    }
    setOpen(next);
    filter.onOpenChange?.(next);
  };
  const reset = () => change(filter.defaultValue ?? []);
  const indicated = deferred && open ? normalize(chosen) : filterValue;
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
          <CustomFilterContent
            render={filter.render}
            value={chosen}
            onValueChange={change}
            reset={reset}
            close={() => changeOpen(false)}
          />
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Menu open={open} onOpenChange={changeOpen}>
      <MenuTrigger render={trigger}>{icon}</MenuTrigger>
      <MenuContent align="start" className="min-w-48">
        {filter.options.map((option) => (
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

function CustomFilterContent({
  render,
  ...props
}: DataTableFilterPanelProps & { render: (props: DataTableFilterPanelProps) => ReactNode }) {
  return render(props);
}

function equalValues(a: string[], b: string[]) {
  return a.length === b.length && a.every((value) => b.includes(value));
}

export { FilterHeader };
