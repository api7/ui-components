'use client';

import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { controlFocus, controlFocusWithin, controlSurface } from '@/lib/control';
import { listboxClassName, popupLayerClassName } from '@/lib/popup';
import { Field as FieldPrimitive } from '@base-ui/react/field';
import { Popover } from '@base-ui/react/popover';
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, XIcon } from 'lucide-react';
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface TreeSelectNode {
  /** Unique across the entire tree. */
  value: string;
  label: ReactNode;
  /** Required for search and accessible names when label is not plain text. */
  textValue?: string;
  children?: readonly TreeSelectNode[];
  /** Disables this node and its descendants. */
  disabled?: boolean;
  /** A non-selectable branch can still be expanded. */
  selectable?: boolean;
}

export interface TreeSelectTagProps {
  node: TreeSelectNode;
  disabled: boolean;
  onRemove: () => void;
}

interface TreeSelectCommonProps {
  nodes: readonly TreeSelectNode[];
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  clearable?: boolean;
  searchable?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  expandedValues?: readonly string[];
  defaultExpandedValues?: readonly string[];
  defaultExpandAll?: boolean;
  onExpandedValuesChange?: (values: string[]) => void;
  /** Search keeps matching nodes, their ancestors and descendants visible. */
  searchValue?: string;
  onSearchValueChange?: (value: string) => void;
  renderTag?: (props: TreeSelectTagProps) => ReactNode;
  /** Wrap or replace the search and tree. Replacement content manages its own focus and selection. */
  renderPopup?: (content: ReactNode) => ReactNode;
  empty?: ReactNode;
  className?: string;
  popupClassName?: string;
  id?: string;
  name?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: ComponentProps<'button'>['aria-invalid'];
  onBlur?: ComponentProps<'button'>['onBlur'];
}

export type TreeSelectProps = TreeSelectCommonProps &
  (
    | {
        multiple?: false;
        value?: string | null;
        defaultValue?: string | null;
        onValueChange?: (value: string | null) => void;
      }
    | { multiple: true; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
  );

interface Row {
  node: TreeSelectNode;
  parent?: string;
  level: number;
  position: number;
  size: number;
  disabled: boolean;
}

function textOf(node: TreeSelectNode) {
  return (
    node.textValue ??
    (typeof node.label === 'string' || typeof node.label === 'number' ? String(node.label) : node.value)
  );
}

function flatten(nodes: readonly TreeSelectNode[], parent?: string, level = 1, disabled = false): Row[] {
  return nodes.flatMap((node, index) => {
    const row = { node, parent, level, position: index + 1, size: nodes.length, disabled: disabled || !!node.disabled };
    return [row, ...flatten(node.children ?? [], node.value, level + 1, row.disabled)];
  });
}

/** Independent selection of tree nodes, with a searchable popup and removable selected tags. */
function TreeSelect(props: TreeSelectProps) {
  const {
    nodes,
    multiple = false,
    placeholder,
    disabled,
    readOnly = false,
    clearable = false,
    searchable = true,
    defaultOpen = false,
    defaultExpandedValues = [],
    defaultExpandAll = false,
    renderTag,
    renderPopup,
    empty,
    className,
    popupClassName,
    id,
    name,
    onBlur,
  } = props;
  const messages = useMessages().treeSelect;
  const [localValue, setLocalValue] = useState<string | string[] | null>(props.defaultValue ?? (multiple ? [] : null));
  const value = 'value' in props ? props.value : localValue;
  const selected = Array.isArray(value) ? value : value == null ? [] : [value];
  const rows = useMemo(() => flatten(nodes), [nodes]);
  const byValue = useMemo(() => new Map(rows.map((row) => [row.node.value, row])), [rows]);
  const [localExpanded, setLocalExpanded] = useState<readonly string[]>(() =>
    defaultExpandAll
      ? rows.filter(({ node }) => node.children?.length).map(({ node }) => node.value)
      : defaultExpandedValues
  );
  const expanded = props.expandedValues ?? localExpanded;
  const [localSearch, setLocalSearch] = useState('');
  const search = props.searchValue ?? localSearch;
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const open = props.open ?? localOpen;
  const [activeValue, setActiveValue] = useState<string>();
  const treeRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const typeahead = useRef({ text: '', time: 0 });
  const treeId = useId();
  const resolvedPlaceholder = placeholder ?? messages.placeholder;
  const query = searchable ? search.trim().toLocaleLowerCase() : '';
  const visible = useMemo(() => {
    if (query) {
      const matches = new Set<string>();
      for (const row of rows) {
        if (!textOf(row.node).toLocaleLowerCase().includes(query)) continue;
        matches.add(row.node.value);
        let parent = row.parent;
        while (parent !== undefined) {
          matches.add(parent);
          parent = byValue.get(parent)?.parent;
        }
      }
      const included = new Set<string>();
      return rows.filter((row) => {
        const matchesAncestor = row.parent !== undefined && included.has(row.parent);
        if (textOf(row.node).toLocaleLowerCase().includes(query) || matchesAncestor) included.add(row.node.value);
        return matches.has(row.node.value) || included.has(row.node.value);
      });
    }
    const shown = new Set<string>();
    return rows.filter((row) => {
      const show = row.parent === undefined || (shown.has(row.parent) && expanded.includes(row.parent));
      if (show) shown.add(row.node.value);
      return show;
    });
  }, [rows, byValue, expanded, query]);
  const active =
    visible.find((row) => row.node.value === activeValue) ??
    visible.find((row) => selected.includes(row.node.value) && !row.disabled) ??
    visible.find((row) => !row.disabled) ??
    visible[0];
  const activeId = active ? `${treeId}-${rows.indexOf(active)}` : undefined;

  useEffect(() => {
    if (open && activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [open, activeId]);

  function setSearch(next: string) {
    if (props.searchValue === undefined) setLocalSearch(next);
    props.onSearchValueChange?.(next);
    setActiveValue(undefined);
  }

  function setOpen(next: boolean) {
    if (props.open === undefined) setLocalOpen(next);
    props.onOpenChange?.(next);
    if (!next) setSearch('');
    setActiveValue(undefined);
  }

  function setValue(next: string[]) {
    if (props.multiple) {
      if (!('value' in props)) setLocalValue(next);
      props.onValueChange?.(next);
    } else {
      if (!('value' in props)) setLocalValue(next[0] ?? null);
      props.onValueChange?.(next[0] ?? null);
    }
  }

  function toggleExpanded(row: Row) {
    if (row.disabled || query) return;
    const next = expanded.includes(row.node.value)
      ? expanded.filter((item) => item !== row.node.value)
      : [...expanded, row.node.value];
    if (props.expandedValues === undefined) setLocalExpanded(next);
    props.onExpandedValuesChange?.(next);
  }

  function select(row: Row) {
    if (row.disabled || readOnly) return;
    if (row.node.selectable === false) {
      if (row.node.children?.length) toggleExpanded(row);
      return;
    }
    setValue(
      multiple
        ? selected.includes(row.node.value)
          ? selected.filter((item) => item !== row.node.value)
          : [...selected, row.node.value]
        : [row.node.value]
    );
    if (!multiple) setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!active || event.nativeEvent.isComposing) return;
    const index = visible.indexOf(active);
    let next: Row | undefined;
    switch (event.key) {
      case 'ArrowDown':
        next = visible[Math.min(index + 1, visible.length - 1)];
        break;
      case 'ArrowUp':
        next = visible[Math.max(index - 1, 0)];
        break;
      case 'Home':
        next = visible[0];
        break;
      case 'End':
        next = visible.at(-1);
        break;
      case 'ArrowRight':
        if (active.node.children?.length) {
          if (!query && !expanded.includes(active.node.value)) toggleExpanded(active);
          else next = visible[index + 1];
        }
        break;
      case 'ArrowLeft':
        if (active.node.children?.length && expanded.includes(active.node.value) && !query) toggleExpanded(active);
        else next = visible.find((row) => row.node.value === active.parent);
        break;
      case 'Enter':
      case ' ':
        select(active);
        break;
      default: {
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing)
          return;
        const now = Date.now();
        const previous = now - typeahead.current.time < 500 ? typeahead.current.text : '';
        const text = previous + event.key.toLocaleLowerCase();
        typeahead.current = { text, time: now };
        const prefix = [...text].every((char) => char === text[0]) ? text[0] : text;
        next = [...visible.slice(index + 1), ...visible.slice(0, index + 1)].find((row) =>
          textOf(row.node).toLocaleLowerCase().startsWith(prefix)
        );
      }
    }
    event.preventDefault();
    event.stopPropagation();
    if (next) setActiveValue(next.node.value);
  }

  return (
    <FieldPrimitive.Control
      id={id}
      name={name}
      value={selected.join(',')}
      disabled={disabled}
      {...(props['aria-label'] !== undefined && { 'aria-label': props['aria-label'] })}
      {...(props['aria-labelledby'] !== undefined && { 'aria-labelledby': props['aria-labelledby'] })}
      {...(props['aria-describedby'] !== undefined && { 'aria-describedby': props['aria-describedby'] })}
      {...(props['aria-invalid'] !== undefined && { 'aria-invalid': props['aria-invalid'] })}
      render={(fieldProps, fieldState) => {
        const blocked = fieldState.disabled || readOnly;
        const { name: fieldName, ...buttonProps } = fieldProps as ComponentProps<'button'>;
        const remove = (key: string) => {
          if (blocked || byValue.get(key)?.disabled) return;
          setValue(selected.filter((item) => item !== key));
          triggerRef.current?.focus();
        };
        const tree = (
          <>
            {searchable && (
              <div className="p-2">
                <input
                  ref={searchRef}
                  aria-label={messages.search}
                  placeholder={messages.search}
                  value={search}
                  className={cn(controlSurface, controlFocus, 'h-8 px-3')}
                  onChange={(event) => setSearch(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                      event.preventDefault();
                      setActiveValue(event.key === 'ArrowDown' ? visible[0]?.node.value : visible.at(-1)?.node.value);
                      treeRef.current?.focus();
                    }
                  }}
                />
              </div>
            )}
            <div
              ref={treeRef}
              role="tree"
              aria-label={props['aria-label'] ?? messages.options}
              aria-multiselectable={multiple || undefined}
              aria-activedescendant={activeId}
              tabIndex={0}
              className="group/tree max-h-64 overflow-y-auto outline-none"
              onKeyDown={handleKeyDown}
              data-slot="tree-select-tree"
            >
              {visible.map((row) => {
                const { node } = row;
                const isExpanded = !!node.children?.length && (!!query || expanded.includes(node.value));
                return (
                  <div
                    key={node.value}
                    id={`${treeId}-${rows.indexOf(row)}`}
                    role="treeitem"
                    tabIndex={-1}
                    aria-label={textOf(node)}
                    aria-level={row.level}
                    aria-posinset={row.position}
                    aria-setsize={row.size}
                    aria-expanded={node.children?.length ? isExpanded : undefined}
                    aria-selected={node.selectable === false ? undefined : selected.includes(node.value)}
                    aria-disabled={row.disabled || undefined}
                    data-active={active === row ? '' : undefined}
                    data-selected={selected.includes(node.value) ? '' : undefined}
                    className="flex min-h-9 cursor-default items-center gap-2 py-2 pr-3 text-sm select-none hover:bg-accent-hover aria-disabled:opacity-50 group-focus/tree:data-active:ring-2 group-focus/tree:data-active:ring-inset group-focus/tree:data-active:ring-ring data-selected:bg-accent-selected"
                    style={{ paddingInlineStart: (row.level - 1) * 16 + 8 }}
                    onKeyDown={handleKeyDown}
                    onClick={() => {
                      setActiveValue(node.value);
                      treeRef.current?.focus();
                      select(row);
                    }}
                    data-slot="tree-select-item"
                  >
                    {node.children?.length ? (
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label={`${isExpanded ? messages.collapse : messages.expand} ${textOf(node)}`}
                        disabled={row.disabled || !!query}
                        className="flex size-4 shrink-0 items-center justify-center"
                        onClick={(event) => {
                          event.stopPropagation();
                          treeRef.current?.focus();
                          setActiveValue(node.value);
                          toggleExpanded(row);
                        }}
                      >
                        {isExpanded ? (
                          <ChevronDownIcon aria-hidden className="size-4" />
                        ) : (
                          <ChevronRightIcon aria-hidden className="size-4" />
                        )}
                      </button>
                    ) : (
                      <span className="size-4 shrink-0" />
                    )}
                    <span className="min-w-0 flex-1 break-words">{node.label}</span>
                    {selected.includes(node.value) && (
                      <CheckIcon aria-hidden className="size-4 shrink-0 text-primary-text" />
                    )}
                  </div>
                );
              })}
            </div>
            {!visible.length && (
              <div role="status" className="px-4 py-3 text-sm text-muted-foreground">
                {empty ?? messages.empty}
              </div>
            )}
          </>
        );
        return (
          <Popover.Root
            open={open && !blocked}
            onOpenChange={(next) => {
              if (!blocked) setOpen(next);
            }}
          >
            <div
              ref={anchorRef}
              data-slot="tree-select"
              aria-disabled={fieldState.disabled || undefined}
              data-disabled={fieldState.disabled ? '' : undefined}
              data-invalid={
                fieldState.valid === false || props['aria-invalid'] === true || props['aria-invalid'] === 'true'
                  ? ''
                  : undefined
              }
              className={cn(controlSurface, controlFocusWithin, 'flex min-h-8 items-start gap-1 px-2 py-1', className)}
            >
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
                {multiple &&
                  selected.map((key) => {
                    const node = byValue.get(key)?.node ?? { value: key, label: key };
                    const tagDisabled = blocked || !!byValue.get(key)?.disabled;
                    return (
                      <span key={key} className="inline-flex max-w-full" data-slot="tree-select-tag">
                        {renderTag ? (
                          renderTag({ node, disabled: tagDisabled, onRemove: () => remove(key) })
                        ) : (
                          <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-secondary px-2 text-sm text-secondary-foreground">
                            <span className="min-w-0 truncate">{node.label}</span>
                            <button
                              type="button"
                              aria-label={`${messages.remove} ${textOf(node)}`}
                              disabled={tagDisabled}
                              className={cn(
                                controlFocus,
                                'shrink-0 rounded-sm disabled:cursor-not-allowed disabled:opacity-50'
                              )}
                              onClick={() => remove(key)}
                            >
                              <XIcon aria-hidden className="size-3" />
                            </button>
                          </span>
                        )}
                      </span>
                    );
                  })}
                <Popover.Trigger
                  {...buttonProps}
                  name={undefined}
                  onChange={undefined}
                  ref={(element: HTMLButtonElement | null) => {
                    triggerRef.current = element;
                    const ref = buttonProps.ref;
                    if (typeof ref === 'function') return ref(element);
                    if (ref) ref.current = element;
                  }}
                  disabled={fieldState.disabled}
                  aria-disabled={blocked || undefined}
                  aria-invalid={props['aria-invalid'] ?? (fieldState.valid === false || undefined)}
                  aria-label={props['aria-label'] ?? (multiple ? resolvedPlaceholder : undefined)}
                  className="flex min-h-5 min-w-6 flex-1 items-center gap-2 text-left outline-none"
                  onBlur={(event) => {
                    buttonProps.onBlur?.(event);
                    onBlur?.(event);
                  }}
                  onKeyDown={(event) => {
                    buttonProps.onKeyDown?.(event);
                    if (!blocked && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
                      event.preventDefault();
                      setOpen(true);
                    }
                  }}
                  data-slot="tree-select-trigger"
                >
                  <span className={cn('min-w-0 flex-1 truncate', !selected.length && 'text-muted-foreground')}>
                    {!selected.length
                      ? resolvedPlaceholder
                      : !multiple
                        ? (byValue.get(selected[0])?.node.label ?? selected[0])
                        : null}
                  </span>
                  <ChevronDownIcon aria-hidden className="size-4 shrink-0" />
                </Popover.Trigger>
              </div>
              {clearable && selected.length > 0 && !blocked && (
                <button
                  type="button"
                  aria-label={messages.clear}
                  className={cn(
                    controlFocus,
                    'flex h-5 shrink-0 items-center rounded-sm text-muted-foreground hover:text-foreground'
                  )}
                  onClick={() => {
                    setValue([]);
                    triggerRef.current?.focus();
                  }}
                >
                  <XIcon aria-hidden className="size-3" />
                </button>
              )}
              {fieldName &&
                (multiple ? selected : [selected[0] ?? '']).map((key) => (
                  <input key={key} type="hidden" name={fieldName} value={key} disabled={fieldState.disabled} />
                ))}
            </div>
            <Popover.Portal>
              <Popover.Positioner anchor={anchorRef} sideOffset={4} align="start" className={popupLayerClassName}>
                <Popover.Popup
                  aria-label={props['aria-label'] ?? messages.options}
                  initialFocus={renderPopup ? undefined : searchable ? searchRef : treeRef}
                  finalFocus={triggerRef}
                  className={cn(
                    listboxClassName,
                    'w-(--anchor-width) min-w-48 max-w-[calc(100vw-2rem)] max-h-(--available-height) outline-none',
                    popupClassName
                  )}
                  data-slot="tree-select-popup"
                >
                  {renderPopup ? renderPopup(tree) : tree}
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        );
      }}
    />
  );
}

export { TreeSelect };
