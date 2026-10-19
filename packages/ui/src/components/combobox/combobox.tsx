'use client';

import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { controlFocus, controlFocusWithin, controlSurface } from '@/lib/control';
import { listboxClassName, listItemClassName } from '@/lib/popup';
import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { CheckIcon, ChevronDownIcon, XIcon } from 'lucide-react';
import { type ReactNode } from 'react';

type WithClassName<P> = Omit<P, 'className'> & { className?: string };

export type ComboboxProps = ComboboxPrimitive.Root.Props<unknown, boolean>;

function Combobox(props: ComboboxProps) {
  return <ComboboxPrimitive.Root {...props} />;
}

export type ComboboxInputProps = WithClassName<ComboboxPrimitive.Input.Props> & {
  /** Accessible name of the clear button. Defaults to the `combobox.clear` message. */
  clearLabel?: string;
  /** Accessible name of the toggle button. Defaults to the `combobox.toggle` message. */
  toggleLabel?: string;
};

function ComboboxInput({ className, clearLabel, toggleLabel, ...props }: ComboboxInputProps) {
  const messages = useMessages();

  return (
    <div className="asu:relative" data-slot="combobox-input-group">
      <ComboboxPrimitive.Input
        className={cn(controlSurface, controlFocus, 'asu:h-8 asu:w-full asu:pr-16 asu:pl-3', className)}
        {...props}
        data-slot="combobox-input"
      />
      <span className="asu:absolute asu:top-1/2 asu:right-2 asu:flex asu:-translate-y-1/2 asu:items-center asu:gap-2">
        <ComboboxPrimitive.Clear
          aria-label={clearLabel ?? messages.combobox.clear}
          className="asu:text-muted-foreground asu:hover:text-foreground"
          data-slot="combobox-clear"
        >
          <XIcon className="asu:size-3" />
        </ComboboxPrimitive.Clear>
        <ComboboxPrimitive.Trigger
          aria-label={toggleLabel ?? messages.combobox.toggle}
          className="asu:flex asu:items-center"
          data-slot="combobox-trigger"
        >
          <ChevronDownIcon aria-hidden="true" className="asu:size-5 asu:shrink-0 asu:text-foreground" />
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
  ...props
}: ComboboxContentProps) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner side={side} sideOffset={sideOffset} align={align}>
        <ComboboxPrimitive.Popup
          className={cn(listboxClassName, 'asu:min-w-(--anchor-width) asu:outline-none', className)}
          {...props}
          data-slot="combobox-content"
        >
          <ComboboxPrimitive.List data-slot="combobox-list">{children}</ComboboxPrimitive.List>
          {empty}
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

export type ComboboxItemProps = WithClassName<ComboboxPrimitive.Item.Props>;

function ComboboxItem({ className, children, ...props }: ComboboxItemProps) {
  return (
    <ComboboxPrimitive.Item
      className={cn(listItemClassName, 'asu:border-b asu:border-border asu:last:border-b-0', className)}
      {...props}
      data-slot="combobox-item"
    >
      <span className="asu:min-w-0 asu:flex-1 asu:truncate">{children}</span>
      <ComboboxPrimitive.ItemIndicator className="asu:flex asu:size-4 asu:shrink-0 asu:items-center asu:justify-center">
        <CheckIcon className="asu:size-4" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

export type ComboboxEmptyProps = WithClassName<ComboboxPrimitive.Empty.Props>;

function ComboboxEmpty({ className, children, ...props }: ComboboxEmptyProps) {
  const messages = useMessages();

  return (
    <ComboboxPrimitive.Empty
      className={cn('asu:px-4 asu:py-2.5 asu:text-sm asu:text-muted-foreground asu:empty:p-0', className)}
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
      className={cn('asu:px-4 asu:py-2 asu:text-xs asu:font-medium asu:text-muted-foreground', className)}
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
    <ComboboxPrimitive.InputGroup
      className={cn(
        controlSurface,
        controlFocusWithin,
        'asu:flex asu:min-h-8 asu:items-start asu:gap-1 asu:px-2 asu:py-1',
        className
      )}
      data-slot="combobox-chips-group"
    >
      <ComboboxPrimitive.Chips
        className="asu:flex asu:min-w-0 asu:flex-1 asu:flex-wrap asu:items-center asu:gap-1"
        {...props}
        data-slot="combobox-chips"
      />
      <ComboboxPrimitive.Clear
        aria-label={clearLabel ?? messages.combobox.clear}
        className="asu:flex asu:h-6 asu:shrink-0 asu:items-center asu:text-muted-foreground asu:hover:text-foreground"
        data-slot="combobox-chips-clear"
      >
        <XIcon className="asu:size-3" />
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
        'asu:inline-flex asu:h-6 asu:items-center asu:gap-1 asu:rounded-full asu:bg-secondary asu:px-2 asu:text-sm asu:text-secondary-foreground',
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
        className="asu:flex asu:items-center asu:text-secondary-foreground/70 asu:hover:text-secondary-foreground"
        data-slot="combobox-chip-remove"
      >
        <XIcon aria-hidden="true" className="asu:size-3" />
      </ComboboxPrimitive.ChipRemove>
    </ComboboxPrimitive.Chip>
  );
}

export type ComboboxChipsInputProps = WithClassName<ComboboxPrimitive.Input.Props>;

function ComboboxChipsInput({ className, ...props }: ComboboxChipsInputProps) {
  return (
    <ComboboxPrimitive.Input
      className={cn(
        'asu:h-6 asu:min-w-16 asu:flex-1 asu:bg-transparent asu:text-sm asu:text-foreground asu:outline-none asu:placeholder:text-muted-foreground asu:disabled:cursor-not-allowed asu:disabled:opacity-50',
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
