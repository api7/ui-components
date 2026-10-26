'use client';

import { Button } from '@/components/button/button';
import type { DataTableFeatures } from '@/components/data-table/data-table';
import { Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/menu/menu';
import { useMessages } from '@/config/config-provider';
import type { Column, RowData } from '@tanstack/react-table';
import { Funnel } from 'lucide-react';
import type { ReactNode } from 'react';

export interface DataTableColumnFilterOption {
  value: string;
  label: ReactNode;
  /** Shown at the end of the option, for example how many rows have this value. */
  count?: number;
}

export interface DataTableColumnFilter {
  /** Names the filter for assistive technology, for example `Status`. */
  label: string;
  options: DataTableColumnFilterOption[];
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
  const active = filterValue !== undefined && filterValue.length > 0;
  const chosen = active ? filterValue : (filter.defaultValue ?? []);
  const required = filter.defaultValue !== undefined;
  // Checking every default value again is the same as no filter.
  const change = (next: string[]) => {
    const isDefault =
      required &&
      filter.defaultValue!.length === next.length &&
      filter.defaultValue!.every((value) => next.includes(value));
    column.setFilterValue(next.length > 0 && !isDefault ? next : undefined);
  };

  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="asu:size-6"
            aria-label={
              active
                ? messages.dataTable.filterActive({ label: filter.label, count: chosen.length })
                : messages.dataTable.filter({ label: filter.label })
            }
          />
        }
      >
        <Funnel
          aria-hidden="true"
          className={active ? 'asu:text-primary-text asu:fill-current' : 'asu:text-muted-foreground'}
        />
      </MenuTrigger>
      <MenuContent align="start" className="asu:min-w-48">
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
            {option.count !== undefined && (
              <span className="asu:ml-auto asu:pl-4 asu:text-muted-foreground">{option.count}</span>
            )}
          </MenuCheckboxItem>
        ))}
        <MenuSeparator />
        <MenuItem disabled={!active} onClick={() => column.setFilterValue(undefined)}>
          {messages.dataTable.resetFilter}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

export { FilterHeader };
