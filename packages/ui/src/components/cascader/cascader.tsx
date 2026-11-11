'use client';

import {
  type CascaderLoader,
  type CascaderOption,
  type CascaderValue,
  isBranch,
  pathKey,
  useCascaderData,
} from './cascader-data';
import { Popover, PopoverContent, type PopoverContentProps } from '@/components/popover/popover';
import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { controlFocus, controlSurface } from '@/lib/control';
import { listItemClassName } from '@/lib/popup';
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import { Select as SelectPrimitive } from '@base-ui/react/select';
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, XIcon } from 'lucide-react';
import {
  type ComponentProps,
  type KeyboardEvent,
  type Ref,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export type { CascaderLoadRequest, CascaderLoader, CascaderOption, CascaderValue } from './cascader-data';

export type CascaderProps = Omit<
  ComponentProps<'input'>,
  'children' | 'value' | 'defaultValue' | 'onChange' | 'type'
> & {
  /** Root options. Changing their contents invalidates loaded children and restores the selected path. */
  options: readonly CascaderOption[];
  /** Selected path. Passing the value key, including undefined, makes selection controlled. */
  value?: readonly CascaderValue[] | null;
  /** Initial uncontrolled path, also restored on a native form reset. */
  defaultValue?: readonly CascaderValue[];
  /** Receives the path and its option objects on every selection, including reselection. Clearing supplies null and []. */
  onValueChange?: (value: CascaderValue[] | null, options: readonly CascaderOption[]) => void;
  /** Allows selecting a branch while keeping its children open. */
  changeOnSelect?: boolean;
  /** Loads immediate children on expansion or while resolving a selected path. */
  loadChildren?: CascaderLoader;
  /** Invalidates loaded children. The caller owns clearing an obsolete selected value. */
  resetKey?: unknown;
  /** Filters supplied and already loaded paths, without fetching unknown descendants. */
  searchable?: boolean;
  /** Shows the root loading state and temporarily hides root options. */
  loading?: boolean;
  /** Shows a clear button when a value is selected and the control is editable. */
  clearable?: boolean;
  /** Preserves the value while preventing opening, editing, and clearing. */
  readOnly?: boolean;
  /** Text shown without a selection. Defaults to the configured locale message. */
  placeholder?: string;
  /** Controlled popup visibility. Disabled and read-only controls remain closed. */
  open?: boolean;
  /** Initial uncontrolled popup visibility. */
  defaultOpen?: boolean;
  /** Called when an interaction requests opening or closing, with the requested visibility. */
  onOpenChange?: (open: boolean) => void;
  /** Formats the complete path and its resolved option prefix, including empty or unresolved paths. */
  displayValue?: (value: readonly CascaderValue[], options: readonly CascaderOption[]) => string;
  /** Customizes the popup's placement, styling, focus behavior, and accessible attributes. */
  popupProps?: Omit<PopoverContentProps, 'children'>;
};

const EMPTY: readonly CascaderValue[] = [];

function scrollSelectedOptions(lists: Array<HTMLDivElement | null>) {
  for (const list of lists) {
    const selected = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    const scroller = list?.parentElement;
    if (!selected || !scroller) continue;
    const item = selected.getBoundingClientRect();
    const viewport = scroller.getBoundingClientRect();
    if (item.top < viewport.top) scroller.scrollTop += item.top - viewport.top;
    else if (item.bottom > viewport.bottom) scroller.scrollTop += item.bottom - viewport.bottom;
  }
}

function setRef<T>(ref: Ref<T> | undefined, value: T) {
  if (typeof ref === 'function') {
    const cleanup = ref(value);
    return typeof cleanup === 'function' ? cleanup : () => ref(null);
  }
  if (ref) ref.current = value;
  return () => {
    if (ref) ref.current = null;
  };
}

function Cascader(props: CascaderProps) {
  const { value, defaultValue, onValueChange, ...controlOptions } = props;
  const [internalValue, setInternalValue] = useState<readonly CascaderValue[] | null>(defaultValue ?? null);
  const currentValue = ('value' in props ? value : internalValue) ?? EMPTY;
  const changeValue = (value: CascaderValue[] | null, options: readonly CascaderOption[]) => {
    if (!('value' in props)) setInternalValue(value);
    onValueChange?.(value, options);
  };
  return (
    // Select owns form registration and validation of the path independently of the displayed search text.
    <SelectPrimitive.Root
      id={props.id}
      name={props.name}
      form={props.form}
      disabled={props.disabled}
      readOnly={props.readOnly}
      required={props.required}
      value={currentValue.length ? JSON.stringify(currentValue) : ''}
      open={false}
      onOpenChange={(_, details) => details.cancel()}
    >
      <SelectPrimitive.Trigger
        nativeButton={false}
        render={(controlProps, state) => (
          <CascaderControl
            {...controlOptions}
            disabled={props.disabled || state.disabled}
            currentValue={currentValue}
            changeValue={changeValue}
            resetValue={() => {
              if (!('value' in props)) setInternalValue(defaultValue ?? null);
            }}
            // Only field integration reaches the input. The Popover owns popup and keyboard interactions.
            controlProps={{
              id: controlProps.id,
              ref: controlProps.ref as Ref<HTMLInputElement>,
              'aria-labelledby': controlProps['aria-labelledby'],
              'aria-describedby': controlProps['aria-describedby'],
              'aria-invalid': controlProps['aria-invalid'],
              'aria-required': controlProps['aria-required'],
              onFocus: controlProps.onFocus,
              onBlur: controlProps.onBlur,
            }}
          />
        )}
      />
    </SelectPrimitive.Root>
  );
}

function CascaderControl({
  options,
  loadChildren,
  resetKey,
  currentValue,
  changeValue,
  resetValue,
  controlProps,
  changeOnSelect = false,
  searchable = false,
  loading = false,
  clearable = false,
  disabled = false,
  readOnly = false,
  placeholder,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  displayValue,
  popupProps,
  className,
  ref: externalRef,
  form,
  ...inputProps
}: Omit<CascaderProps, 'value' | 'defaultValue' | 'onValueChange'> & {
  currentValue: readonly CascaderValue[];
  changeValue: NonNullable<CascaderProps['onValueChange']>;
  resetValue: () => void;
  controlProps: ComponentProps<'input'>;
}) {
  const messages = useMessages().cascader;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open = !disabled && !readOnly && (controlledOpen ?? internalOpen);
  const [expanded, setExpanded] = useState<readonly CascaderValue[]>(currentValue);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<Record<number, number>>({});
  const listRefs = useRef<Array<HTMLDivElement | null>>([]);
  const columnsRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<number | null>(null);
  const typeahead = useRef({ text: '', time: 0 });
  const id = useId();
  const triggerRef = useRef<HTMLInputElement>(null);
  const labelledBy = inputProps['aria-labelledby'] ?? controlProps['aria-labelledby'];
  const triggerRefCallback = useMemo(
    () => (node: HTMLInputElement | null) => {
      triggerRef.current = node;
      if (!node) return;
      const cleanups = [setRef(controlProps.ref, node), setRef(externalRef, node)];
      return () => {
        triggerRef.current = null;
        cleanups.forEach((cleanup) => cleanup());
      };
    },
    [controlProps.ref, externalRef, triggerRef]
  );
  const data = useCascaderData(
    options,
    loadChildren,
    resetKey,
    !disabled && !readOnly && (open || currentValue.length > 1)
  );
  const selectedOptions = data.resolve(currentValue);
  const selectedKey = pathKey(currentValue);

  const optionsKey = data.optionsKey;
  const [previous, setPrevious] = useState({ selectedKey, optionsKey, resetKey, open });
  if (
    previous.selectedKey !== selectedKey ||
    previous.optionsKey !== optionsKey ||
    !Object.is(previous.resetKey, resetKey) ||
    previous.open !== open
  ) {
    setPrevious({ selectedKey, optionsKey, resetKey, open });
    setExpanded(currentValue);
    setActive({});
    if (previous.open !== open && !open) setQuery('');
  }

  const resetRef = useRef(resetValue);
  useLayoutEffect(() => {
    resetRef.current = resetValue;
  }, [resetValue]);

  useEffect(() => {
    const element = triggerRef.current?.form;
    let timer: ReturnType<typeof setTimeout>;
    const reset = (event: Event) => {
      // React's delegated reset handler can cancel the native event later in its propagation.
      timer = setTimeout(() => {
        if (!event.defaultPrevented) resetRef.current();
      }, 0);
    };
    element?.addEventListener('reset', reset);
    return () => {
      element?.removeEventListener('reset', reset);
      clearTimeout(timer);
    };
  }, [form, triggerRef]);

  // Resolve one missing ancestor at a time, including a selected path before the popup opens.
  useEffect(() => {
    if (disabled || readOnly || loading || !loadChildren) return;
    for (const path of [currentValue, ...(open ? [expanded] : [])]) {
      const resolved = data.resolve(path);
      const last = resolved.at(-1);
      if (!last || last.disabled || !isBranch(last)) continue;
      const values = resolved.map((item) => item.value);
      const needsChildren = resolved.length < path.length || (open && path === expanded);
      if (needsChildren && !data.children(last, values) && data.entries.get(pathKey(values))?.status !== 'error') {
        void data.load(resolved);
      }
    }
  }, [data, currentValue, expanded, open, disabled, readOnly, loading, loadChildren]);

  const changeOpen = (next: boolean) => {
    if (next && (disabled || readOnly)) return;
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const choose = (path: CascaderOption[], commit: boolean) => {
    if (disabled || readOnly || path.some((item) => item.disabled)) return;
    const values = path.map((item) => item.value);
    const last = path.at(-1)!;
    setExpanded(values);
    setActive((prev) => Object.fromEntries(Object.entries(prev).filter(([level]) => Number(level) < values.length)));
    if (commit && (changeOnSelect || !isBranch(last))) {
      changeValue(values, path);
      if (!isBranch(last) || query.trim()) changeOpen(false);
    }
  };

  type Column = { parent: CascaderOption[]; items: readonly CascaderOption[] };
  const columns: Column[] = [{ parent: [], items: loading ? [] : options }];
  let parent: CascaderOption[] = [];
  for (const value of expanded) {
    const option = columns.at(-1)!.items.find((item) => item.value === value);
    if (!option || option.disabled || !isBranch(option)) break;
    parent = [...parent, option];
    columns.push({
      parent,
      items:
        data.children(
          option,
          parent.map((item) => item.value)
        ) ?? [],
    });
  }

  const searchPaths: CascaderOption[][] = [];
  const search = query.trim().toLowerCase();
  const collect = (items: readonly CascaderOption[], ancestors: CascaderOption[]) => {
    for (const item of items) {
      if (item.disabled) continue;
      const path = [...ancestors, item];
      if ((changeOnSelect || !isBranch(item)) && path.some((part) => part.label.toLowerCase().includes(search)))
        searchPaths.push(path);
      const children = data.children(
        item,
        path.map((part) => part.value)
      );
      if (children) collect(children, path);
    }
  };
  if (search) collect(loading ? [] : options, []);
  const visibleColumns = search ? [{ parent: [], items: searchPaths.map((path) => path.at(-1)!) }] : columns;
  const columnCount = visibleColumns.length;
  useLayoutEffect(() => {
    if (!open || search) return;
    const revealLastColumn = () => {
      const scroller = columnsRef.current;
      if (scroller)
        scroller.scrollLeft =
          getComputedStyle(scroller).direction === 'rtl' ? -scroller.scrollWidth : scroller.scrollWidth;
    };
    revealLastColumn();
    // Positioning can constrain the popup width after its columns have mounted.
    const frame = requestAnimationFrame(revealLastColumn);
    return () => cancelAnimationFrame(frame);
  }, [open, search, columnCount]);
  useLayoutEffect(() => {
    if (open && !search) scrollSelectedOptions(listRefs.current.slice(0, columnCount));
  }, [open, search, columnCount, selectedKey, data.entries, options]);
  const rowIndex = (items: readonly CascaderOption[], level: number) => {
    const index = active[level];
    const expandedIndex = search ? -1 : items.findIndex((item) => !item.disabled && item.value === expanded[level]);
    return index !== undefined && items[index] && !items[index].disabled
      ? index
      : expandedIndex >= 0
        ? expandedIndex
        : items.findIndex((item) => !item.disabled);
  };

  useLayoutEffect(() => {
    if (pendingFocus.current !== null) {
      listRefs.current[pendingFocus.current]?.focus();
      pendingFocus.current = null;
    }
    for (const [level, index] of Object.entries(active)) {
      if (document.activeElement === listRefs.current[Number(level)]) {
        document.getElementById(`${id}-${level}-${index}`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  });

  const handleKey = (event: KeyboardEvent<HTMLDivElement>, column: Column, level: number) => {
    event.currentTarget.focus();
    const { items } = column;
    const index = rowIndex(items, level);
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    let next = index;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const step = event.key === 'ArrowDown' ? 1 : -1;
      for (let count = 1; count <= items.length; count += 1) {
        const candidate = (index + step * count + items.length) % items.length;
        if (!items[candidate].disabled) {
          next = candidate;
          break;
        }
      }
    } else if (event.key === 'Home' || event.key === 'End') {
      next =
        event.key === 'Home'
          ? items.findIndex((item) => !item.disabled)
          : items.reduce((last, item, position) => (item.disabled ? last : position), -1);
    } else if (event.key === back && !search) {
      event.preventDefault();
      listRefs.current[level - 1]?.focus();
      return;
    } else if (['Enter', ' ', forward].includes(event.key) && index >= 0) {
      event.preventDefault();
      const path = search ? searchPaths[index] : [...column.parent, items[index]];
      if (event.key === forward && (search || !isBranch(items[index]))) return;
      choose(path, event.key !== forward);
      if (event.key === forward) {
        pendingFocus.current = level + 1;
      }
      return;
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = event.timeStamp;
      typeahead.current = {
        text: (now - typeahead.current.time < 700 ? typeahead.current.text : '') + event.key.toLowerCase(),
        time: now,
      };
      const match = items.findIndex(
        (item) => !item.disabled && item.label.toLowerCase().startsWith(typeahead.current.text)
      );
      if (match >= 0) next = match;
    } else return;
    event.preventDefault();
    setActive((prev) => ({ ...prev, [level]: next }));
  };

  const label = placeholder ?? messages.placeholder;
  const renderedValue =
    displayValue?.(currentValue, selectedOptions) ??
    currentValue.map((value, index) => selectedOptions[index]?.label ?? String(value)).join(' / ');
  const clear = () => {
    changeValue(null, []);
    setExpanded([]);
    setQuery('');
    triggerRef.current?.focus();
  };

  return (
    <Popover
      open={open}
      onOpenChange={changeOpen}
      onOpenChangeComplete={(opened) => {
        if (opened && !search) scrollSelectedOptions(listRefs.current.slice(0, columnCount));
      }}
    >
      <div className={cn('relative w-full', className)} data-slot="cascader">
        <PopoverPrimitive.Trigger
          nativeButton={false}
          role="combobox"
          disabled={disabled}
          aria-readonly={readOnly || undefined}
          aria-autocomplete={searchable ? 'list' : 'none'}
          aria-labelledby={labelledBy}
          aria-label={inputProps['aria-label'] ?? (labelledBy ? undefined : label)}
          aria-busy={loading || undefined}
          className={cn(
            controlSurface,
            controlFocus,
            'h-8 truncate ps-3 pe-10 text-start',
            !searchable && 'cursor-pointer',
            clearable && currentValue.length > 0 && !disabled && !readOnly && 'pe-16'
          )}
          data-slot="cascader-trigger"
          render={
            <input
              {...controlProps}
              {...inputProps}
              ref={triggerRefCallback}
              name={undefined}
              required={false}
              form={form}
              type="text"
              readOnly={!searchable || readOnly}
              autoComplete="off"
              value={searchable && open ? query : renderedValue}
              placeholder={searchable && open && currentValue.length ? renderedValue : label}
              onFocus={(event) => {
                controlProps.onFocus?.(event);
                inputProps.onFocus?.(event);
                if (searchable && !open) event.currentTarget.select();
              }}
              onBlur={(event) => {
                controlProps.onBlur?.(event);
                inputProps.onBlur?.(event);
              }}
              onChange={(event) => {
                if (!open) changeOpen(true);
                setQuery(event.target.value);
                setActive({});
              }}
            />
          }
          onClick={(event) => {
            event.preventBaseUIHandler();
            if (!event.defaultPrevented && !open) changeOpen(true);
          }}
          onKeyDown={(event) => {
            event.preventBaseUIHandler();
            if (event.defaultPrevented || event.nativeEvent.isComposing) return;
            if (['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key) || (!searchable && event.key === ' ')) {
              event.preventDefault();
              if (open) listRefs.current[0]?.focus();
              else changeOpen(true);
            }
          }}
          onKeyUp={(event) => event.preventBaseUIHandler()}
        />
        <ChevronDownIcon aria-hidden className="pointer-events-none absolute end-3 top-1/2 size-5 -translate-y-1/2" />
        {clearable && currentValue.length > 0 && !disabled && !readOnly && (
          <button
            type="button"
            aria-label={messages.clear}
            className={cn(
              'absolute end-10 top-1/2 -translate-y-1/2 rounded-sm text-muted-foreground hover:text-foreground',
              controlFocus
            )}
            onClick={clear}
          >
            <XIcon aria-hidden className="size-3" />
          </button>
        )}
      </div>
      <PopoverContent
        aria-label={inputProps['aria-label'] ?? label}
        initialFocus={() => (searchable ? triggerRef.current : listRefs.current[0])}
        {...popupProps}
        className={cn('w-auto min-w-(--anchor-width) overflow-hidden p-0', popupProps?.className)}
      >
        {searchable && loadChildren && messages.searchHint && (
          <p className="border-b border-border p-2 text-xs text-muted-foreground">{messages.searchHint}</p>
        )}
        <span id={`${id}-branch`} className="sr-only">
          {messages.branch}
        </span>
        <div ref={columnsRef} className="flex max-w-[calc(100vw-2rem)] overflow-x-auto" data-slot="cascader-columns">
          {visibleColumns.map((column, level) => {
            const values = column.parent.map((item) => item.value);
            const entry = data.entries.get(pathKey(values));
            const busy = loading || entry?.status === 'loading';
            const failed = entry?.status === 'error';
            const index = rowIndex(column.items, level);
            return (
              <div
                key={search ? 'search' : pathKey(values)}
                className="max-h-[300px] min-w-44 flex-1 overflow-y-auto border-e border-border bg-muted last:border-e-0"
              >
                <div
                  role="listbox"
                  tabIndex={0}
                  ref={(node) => {
                    listRefs.current[level] = node;
                  }}
                  aria-label={
                    search
                      ? messages.results
                      : messages.level({ level: level + 1, label: column.parent.at(-1)?.label ?? label })
                  }
                  aria-activedescendant={index >= 0 ? `${id}-${level}-${index}` : undefined}
                  aria-busy={busy || undefined}
                  className="min-h-1 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40"
                  onKeyDown={(event) => handleKey(event, column, level)}
                >
                  {column.items.map((item, itemIndex) => {
                    const path = search ? searchPaths[itemIndex] : [...column.parent, item];
                    const pathValues = path.map((part) => part.value);
                    const selected =
                      pathKey(pathValues) === pathKey(search ? currentValue : currentValue.slice(0, path.length));
                    return (
                      <div
                        key={pathKey(path.map((part) => part.value))}
                        id={`${id}-${level}-${itemIndex}`}
                        role="option"
                        tabIndex={-1}
                        aria-selected={selected}
                        aria-describedby={!search && isBranch(item) ? `${id}-branch` : undefined}
                        aria-disabled={item.disabled || undefined}
                        data-selected={selected || undefined}
                        data-disabled={item.disabled || undefined}
                        data-highlighted={index === itemIndex || undefined}
                        className={cn(listItemClassName, 'min-w-44 hover:bg-accent-hover')}
                        onMouseDown={(event) => {
                          if (searchable) event.preventDefault();
                        }}
                        onClick={() => {
                          if (searchable) triggerRef.current?.focus();
                          else listRefs.current[level]?.focus();
                          setActive((prev) => ({ ...prev, [level]: itemIndex }));
                          choose(path, true);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            event.stopPropagation();
                            choose(path, true);
                          }
                        }}
                      >
                        <span className="min-w-0 flex-1 break-words">
                          {search ? path.map((part) => part.label).join(' / ') : item.label}
                        </span>
                        {selected && <CheckIcon aria-hidden className="size-4 shrink-0" />}
                        {!search && isBranch(item) && (
                          <ChevronRightIcon aria-hidden className="size-4 shrink-0 rtl:rotate-180" />
                        )}
                      </div>
                    );
                  })}
                </div>
                {busy && (
                  <p role="status" className="px-4 py-3 text-sm text-muted-foreground">
                    {messages.loading}
                  </p>
                )}
                {failed && (
                  <div className="px-4 py-3 text-sm">
                    <p role="status">{messages.error}</p>
                    <button
                      type="button"
                      className={cn('mt-2 text-primary-text hover:underline', controlFocus)}
                      onClick={() => void data.load(column.parent)}
                    >
                      {messages.retry}
                    </button>
                  </div>
                )}
                {!busy && !failed && column.items.length === 0 && (
                  <p role="status" className="px-4 py-3 text-sm text-muted-foreground">
                    {messages.empty}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export { Cascader };
