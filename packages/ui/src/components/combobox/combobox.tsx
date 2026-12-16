'use client';

import {
  ComboboxLoadingContext,
  type ComboboxLoadingOptions,
  ComboboxLoadingStatus,
  useComboboxInputRef,
  useComboboxLoading,
  useComboboxLoadingContext,
} from './combobox-loading';
import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { controlFocus, controlFocusWithin, controlSurface } from '@/lib/control';
import { listboxClassName, listItemClassName, popupLayerClassName } from '@/lib/popup';
import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { CheckIcon, ChevronDownIcon, XIcon } from 'lucide-react';
import { type ReactNode, useRef, useState } from 'react';

export type { ComboboxLoadRequest, ComboboxPage } from './combobox-loading';

type WithClassName<P> = Omit<P, 'className'> & { className?: string };

type LocalSource = { loadItems?: never; debounceMs?: never; resetKey?: never };
type ManagedProps = 'items' | 'filteredItems' | 'filter' | 'inputValue' | 'defaultInputValue';

export type ComboboxProps<Item = unknown, Multiple extends boolean | undefined = boolean> =
  | (ComboboxPrimitive.Root.Props<Item, Multiple> & LocalSource)
  | (Omit<ComboboxPrimitive.Root.Props<Item, Multiple>, ManagedProps> &
      ComboboxLoadingOptions<Item> & { [K in ManagedProps]?: never });

function Combobox<Item, Multiple extends boolean | undefined = false>({
  loadItems,
  debounceMs = 300,
  resetKey,
  ...props
}: ComboboxProps<Item, Multiple>) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(props.defaultOpen ?? false);
  const open = props.open ?? uncontrolledOpen;
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const state = useComboboxLoading(loadItems, search, !!loadItems && open && !props.disabled, debounceMs, resetKey);

  const asyncProps: Partial<ComboboxPrimitive.Root.Props<Item, Multiple>> = loadItems
    ? {
        items: state.items,
        filter: null,
        open,
        onOpenChange: (nextOpen, details) => {
          props.onOpenChange?.(nextOpen, details);
          if (details.isCanceled) return;
          setUncontrolledOpen(nextOpen);
        },
        onInputValueChange: (value, details) => {
          props.onInputValueChange?.(value, details);
          if (details.isCanceled) return;
          if (
            details.reason === 'input-change' ||
            details.reason === 'input-clear' ||
            details.reason === 'clear-press'
          ) {
            setSearch(value);
          } else if (details.reason === 'item-press' || details.reason === 'none') {
            setSearch('');
          }
        },
      }
    : {};

  return (
    <ComboboxLoadingContext.Provider value={loadItems ? { ...state, inputRef } : null}>
      <ComboboxPrimitive.Root {...props} {...asyncProps} />
    </ComboboxLoadingContext.Provider>
  );
}

export type ComboboxInputProps = WithClassName<ComboboxPrimitive.Input.Props> & {
  /** Accessible name of the clear button. Defaults to the `combobox.clear` message. */
  clearLabel?: string;
  /** Accessible name of the toggle button. Defaults to the `combobox.toggle` message. */
  toggleLabel?: string;
};

function ComboboxInput({ className, clearLabel, toggleLabel, ref, ...props }: ComboboxInputProps) {
  const messages = useMessages();
  const inputRef = useComboboxInputRef(ref);

  return (
    <div className="relative" data-slot="combobox-input-group">
      <ComboboxPrimitive.Input
        ref={inputRef}
        className={cn(controlSurface, controlFocus, 'h-8 w-full pr-16 pl-3', className)}
        {...props}
        data-slot="combobox-input"
      />
      <span className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-2">
        <ComboboxPrimitive.Clear
          aria-label={clearLabel ?? messages.combobox.clear}
          className="text-muted-foreground hover:text-foreground"
          data-slot="combobox-clear"
        >
          <XIcon className="size-3" />
        </ComboboxPrimitive.Clear>
        <ComboboxPrimitive.Trigger
          aria-label={toggleLabel ?? messages.combobox.toggle}
          className="flex items-center"
          data-slot="combobox-trigger"
        >
          <ChevronDownIcon aria-hidden="true" className="size-5 shrink-0 text-foreground" />
        </ComboboxPrimitive.Trigger>
      </span>
    </div>
  );
}

export type ComboboxContentProps = Omit<WithClassName<ComboboxPrimitive.Popup.Props>, 'children'> & {
  side?: ComboboxPrimitive.Positioner.Props['side'];
  sideOffset?: ComboboxPrimitive.Positioner.Props['sideOffset'];
  align?: ComboboxPrimitive.Positioner.Props['align'];
  children?: ComboboxPrimitive.List.Props['children'];
  /** Content shown when no item matches. Defaults to the localized 'No results' message. */
  empty?: ReactNode;
};

function ComboboxContent({
  className,
  side = 'bottom',
  sideOffset = 4,
  align = 'start',
  children,
  empty = <ComboboxEmpty />,
  onScroll,
  ...props
}: ComboboxContentProps) {
  const asyncState = useComboboxLoadingContext();

  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner className={popupLayerClassName} side={side} sideOffset={sideOffset} align={align}>
        <ComboboxPrimitive.Popup
          className={cn(listboxClassName, 'min-w-(--anchor-width) outline-none', className)}
          {...props}
          onScroll={(event) => {
            onScroll?.(event);
            if (event.defaultPrevented || !asyncState?.enabled || asyncState.loading || asyncState.failed) return;
            const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
            if (scrollHeight - scrollTop - clientHeight <= 32) asyncState.loadMore();
          }}
          data-slot="combobox-content"
        >
          <ComboboxPrimitive.List aria-busy={asyncState?.loading} data-slot="combobox-list">
            {children}
          </ComboboxPrimitive.List>
          {!asyncState?.loading && !asyncState?.failed && !asyncState?.hasMore && empty}
          <ComboboxLoadingStatus />
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

export type ComboboxItemProps = WithClassName<ComboboxPrimitive.Item.Props>;

function ComboboxItem({ className, children, ...props }: ComboboxItemProps) {
  return (
    <ComboboxPrimitive.Item
      className={cn(listItemClassName, 'border-b border-border last:border-b-0', className)}
      {...props}
      data-slot="combobox-item"
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <ComboboxPrimitive.ItemIndicator className="flex size-4 shrink-0 items-center justify-center">
        <CheckIcon className="size-4" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

export type ComboboxEmptyProps = WithClassName<ComboboxPrimitive.Empty.Props>;

function ComboboxEmpty({ className, children, ...props }: ComboboxEmptyProps) {
  const messages = useMessages();

  return (
    <ComboboxPrimitive.Empty
      className={cn('px-4 py-2.5 text-sm text-muted-foreground empty:p-0', className)}
      {...props}
      data-slot="combobox-empty"
    >
      {children ?? messages.combobox.empty}
    </ComboboxPrimitive.Empty>
  );
}

export type ComboboxGroupProps = WithClassName<ComboboxPrimitive.Group.Props>;

function ComboboxGroup({ className, ...props }: ComboboxGroupProps) {
  return <ComboboxPrimitive.Group className={className} {...props} data-slot="combobox-group" />;
}

export type ComboboxGroupLabelProps = WithClassName<ComboboxPrimitive.GroupLabel.Props>;

function ComboboxGroupLabel({ className, ...props }: ComboboxGroupLabelProps) {
  return (
    <ComboboxPrimitive.GroupLabel
      className={cn('px-4 py-2 text-xs font-medium text-muted-foreground', className)}
      {...props}
      data-slot="combobox-group-label"
    />
  );
}

export type ComboboxValueProps = ComboboxPrimitive.Value.Props;

function ComboboxValue(props: ComboboxValueProps) {
  return <ComboboxPrimitive.Value {...props} />;
}

export type ComboboxChipsProps = WithClassName<ComboboxPrimitive.Chips.Props> & {
  /** Accessible name of the clear-all button. Defaults to the `combobox.clear` message. */
  clearLabel?: string;
};

function ComboboxChips({ className, clearLabel, ...props }: ComboboxChipsProps) {
  const messages = useMessages();

  return (
    // The chips wrap inside their own box, which takes the room that is left, so the clear-all button stays at the right
    // end of the first row. A group that wrapped itself would put the button under the chips, at the left.
    // Subtract the 1px vertical border from one spacing step so a single row (2px border, two padded sides, and h-6 inner row) equals h-8 at any root font size.
    <ComboboxPrimitive.InputGroup
      className={cn(
        controlSurface,
        controlFocusWithin,
        'flex min-h-8 items-start gap-1 px-2 py-[calc(var(--spacing)-1px)]',
        className
      )}
      data-slot="combobox-chips-group"
    >
      <ComboboxPrimitive.Chips
        className="flex min-w-0 flex-1 flex-wrap items-center gap-1"
        {...props}
        data-slot="combobox-chips"
      />
      <ComboboxPrimitive.Clear
        aria-label={clearLabel ?? messages.combobox.clear}
        className="flex h-6 shrink-0 items-center text-muted-foreground hover:text-foreground"
        data-slot="combobox-chips-clear"
      >
        <XIcon className="size-3" />
      </ComboboxPrimitive.Clear>
    </ComboboxPrimitive.InputGroup>
  );
}

export type ComboboxChipProps = WithClassName<ComboboxPrimitive.Chip.Props> & {
  /** Accessible name of the remove button. Defaults to the `combobox.remove` message. */
  removeLabel?: string;
};

function ComboboxChip({ className, children, removeLabel, ...props }: ComboboxChipProps) {
  const messages = useMessages();
  const defaultLabel = typeof children === 'string' ? children : undefined;

  return (
    <ComboboxPrimitive.Chip
      aria-label={defaultLabel}
      className={cn(
        'inline-flex h-6 items-center gap-1 rounded-full bg-secondary px-2 text-sm text-secondary-foreground',
        className
      )}
      {...props}
      data-slot="combobox-chip"
    >
      {children}
      <ComboboxPrimitive.ChipRemove
        aria-label={
          removeLabel ?? (defaultLabel ? `${messages.combobox.remove} ${defaultLabel}` : messages.combobox.remove)
        }
        className="flex items-center text-secondary-foreground/70 hover:text-secondary-foreground"
        data-slot="combobox-chip-remove"
      >
        <XIcon aria-hidden="true" className="size-3" />
      </ComboboxPrimitive.ChipRemove>
    </ComboboxPrimitive.Chip>
  );
}

export type ComboboxChipsInputProps = WithClassName<ComboboxPrimitive.Input.Props>;

function ComboboxChipsInput({ className, ref, ...props }: ComboboxChipsInputProps) {
  const inputRef = useComboboxInputRef(ref);
  return (
    <ComboboxPrimitive.Input
      ref={inputRef}
      className={cn(
        'h-6 min-w-16 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
      data-slot="combobox-chips-input"
    />
  );
}

export {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxValue,
};
