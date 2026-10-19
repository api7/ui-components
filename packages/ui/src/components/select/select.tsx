'use client';

import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { controlFocus, controlSurface } from '@/lib/control';
import { listboxClassName, listItemClassName } from '@/lib/popup';
import { Select as SelectPrimitive } from '@base-ui/react/select';
import { CheckIcon, ChevronDownIcon, XIcon } from 'lucide-react';
import { createContext, type RefObject, useCallback, useContext, useMemo, useRef, useState } from 'react';

type WithClassName<P> = Omit<P, 'className'> & { className?: string };

interface SelectClearState {
  hasValue: boolean;
  clearLabel?: string;
  onClear: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const SelectClearContext = createContext<SelectClearState | undefined>(undefined);

export type SelectProps = SelectPrimitive.Root.Props<unknown, boolean> & {
  /**
   * Shows a clear (X) button inside the trigger, before the chevron, once a value is selected.
   * Clicking it resets the value to `null` (or `[]` when `multiple`) and calls `onValueChange`,
   * without opening the popup.
   *
   * Lives on the root rather than on `SelectTrigger` because clearing mutates the select's
   * value, and the root is the single owner of that value whether the select is controlled or
   * uncontrolled.
   * @default false
   */
  clearable?: boolean;
  /** Accessible name of the clear button. Defaults to the `select.clear` message. */
  clearLabel?: string;
};

/**
 * Pass `items` (a value-to-label map, e.g. `{ http: 'HTTP' }`, or a `{ label, value }[]` list)
 * whenever an item's `value` isn't itself a good label for the trigger, e.g. a machine key like
 * `"http"` that should display as `"HTTP"`. With `items` set, `<SelectValue>` and the trigger
 * render the matching label instead of the raw value.
 */
function Select({
  clearable = false,
  clearLabel,
  value,
  defaultValue,
  multiple,
  onValueChange,
  disabled,
  readOnly,
  ...props
}: SelectProps) {
  const emptyValue = useMemo(() => (multiple ? [] : null), [multiple]);
  const [uncontrolledValue, setUncontrolledValue] = useState<unknown>(defaultValue ?? emptyValue);
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : uncontrolledValue;
  const triggerRef = useRef<HTMLButtonElement>(null);

  const handleValueChange = useCallback(
    (nextValue: unknown, eventDetails: SelectPrimitive.Root.ChangeEventDetails) => {
      // The consumer runs first so an `eventDetails.cancel()` call keeps the current selection.
      onValueChange?.(nextValue, eventDetails);
      if (!isControlled && !eventDetails.isCanceled) setUncontrolledValue(nextValue);
    },
    [isControlled, onValueChange]
  );

  const handleClear = useCallback(() => {
    if (!isControlled) setUncontrolledValue(emptyValue);
    // Synthesized because the clear button lives outside Base UI's trigger/popup event flow,
    // so there is no native event for this change.
    const noop = () => undefined;
    const eventDetails = {
      reason: 'none',
      event: new Event('clear'),
      cancel: noop,
      allowPropagation: noop,
      isCanceled: false,
      isPropagationAllowed: false,
      trigger: undefined,
    } as unknown as SelectPrimitive.Root.ChangeEventDetails;
    onValueChange?.(emptyValue, eventDetails);
    triggerRef.current?.focus();
  }, [isControlled, emptyValue, onValueChange]);

  const hasValue = Array.isArray(currentValue)
    ? currentValue.length > 0
    : currentValue !== null && currentValue !== undefined;
  // The clear button is hidden while the select is disabled or read-only, matching a native
  // `<select>`'s inability to be reset through anything but the disabled/read-only control itself.
  // One managed Root serves both modes, so toggling `clearable` never remounts it or drops
  // an uncontrolled selection.
  const showClear = clearable && hasValue && !disabled && !readOnly;

  return (
    <SelectClearContext.Provider value={{ hasValue: showClear, clearLabel, onClear: handleClear, triggerRef }}>
      <SelectPrimitive.Root
        value={currentValue}
        multiple={multiple}
        onValueChange={handleValueChange}
        disabled={disabled}
        readOnly={readOnly}
        {...props}
      />
    </SelectClearContext.Provider>
  );
}

export type SelectTriggerProps = WithClassName<SelectPrimitive.Trigger.Props> & {
  /** `sm` is the 24px compact trigger used inside dense toolbars such as pagination. */
  size?: 'default' | 'sm';
};

/**
 * `className` applies to the outer box that sizes the trigger (the trigger fills it), so width
 * and layout utilities such as `w-48` keep the clearable Select's clear button aligned.
 */
function SelectTrigger({ className, children, size = 'default', ...props }: SelectTriggerProps) {
  const clearState = useContext(SelectClearContext);
  const messages = useMessages();
  const showClear = clearState?.hasValue ?? false;

  return (
    // `className` sizes this outer box and the trigger fills it, so the absolutely positioned
    // clear button always lines up with the trigger's right edge.
    <div className={cn('asu:relative asu:flex asu:w-full', className)} data-slot="select-trigger-wrapper">
      <SelectPrimitive.Trigger
        ref={clearState?.triggerRef}
        className={cn(
          controlSurface,
          controlFocus,
          'asu:peer/select-trigger asu:flex asu:w-full asu:items-center asu:justify-between',
          size === 'sm' ? 'asu:h-6 asu:gap-1 asu:px-2' : 'asu:h-8 asu:gap-2 asu:px-3'
        )}
        {...props}
        data-slot="select-trigger"
      >
        {children}
        <span className="asu:flex asu:shrink-0 asu:items-center asu:gap-2">
          {/* Reserves room inside the real flex layout so long values truncate before the
              absolutely positioned clear button, which sits outside the trigger button. */}
          {showClear && <span aria-hidden className="asu:size-3" />}
          <SelectPrimitive.Icon>
            <ChevronDownIcon
              className={cn('asu:shrink-0 asu:text-foreground', size === 'sm' ? 'asu:size-3.5' : 'asu:size-5')}
            />
          </SelectPrimitive.Icon>
        </span>
      </SelectPrimitive.Trigger>
      {showClear && clearState && (
        <button
          type="button"
          aria-label={clearState.clearLabel ?? messages.select.clear}
          onClick={(event) => {
            event.stopPropagation();
            clearState.onClear();
          }}
          className={cn(
            'asu:absolute asu:top-1/2 asu:-translate-y-1/2 asu:rounded-sm asu:text-muted-foreground asu:outline-none asu:hover:text-foreground',
            size === 'sm' ? 'asu:right-6' : 'asu:right-8',
            // A disabled Field disables the trigger without the Select root knowing, so the
            // trigger's data-disabled hides the clear button as well.
            'asu:peer-data-disabled/select-trigger:hidden',
            controlFocus
          )}
          data-slot="select-clear"
        >
          <XIcon className="asu:size-3" />
        </button>
      )}
    </div>
  );
}

export type SelectValueProps = WithClassName<SelectPrimitive.Value.Props>;

function SelectValue({ className, ...props }: SelectValueProps) {
  return (
    <SelectPrimitive.Value
      className={cn('asu:min-w-0 asu:truncate asu:text-left asu:data-placeholder:text-muted-foreground', className)}
      {...props}
      data-slot="select-value"
    />
  );
}

export type SelectContentProps = WithClassName<SelectPrimitive.Popup.Props> & {
  side?: SelectPrimitive.Positioner.Props['side'];
  sideOffset?: SelectPrimitive.Positioner.Props['sideOffset'];
  align?: SelectPrimitive.Positioner.Props['align'];
  alignItemWithTrigger?: SelectPrimitive.Positioner.Props['alignItemWithTrigger'];
};

function SelectContent({
  className,
  side = 'bottom',
  sideOffset = 4,
  align = 'start',
  alignItemWithTrigger = false,
  children,
  ...props
}: SelectContentProps) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignItemWithTrigger={alignItemWithTrigger}
      >
        <SelectPrimitive.Popup className="asu:outline-none" {...props} data-slot="select-popup">
          <SelectPrimitive.List
            className={cn(listboxClassName, 'asu:min-w-(--anchor-width)', className)}
            data-slot="select-content"
          >
            {children}
          </SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

export type SelectItemProps = WithClassName<SelectPrimitive.Item.Props>;

function SelectItem({ className, children, ...props }: SelectItemProps) {
  return (
    <SelectPrimitive.Item className={cn(listItemClassName, className)} {...props} data-slot="select-item">
      <SelectPrimitive.ItemText className="asu:min-w-0 asu:flex-1 asu:truncate">{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="asu:flex asu:size-4 asu:shrink-0 asu:items-center asu:justify-center">
        <CheckIcon className="asu:size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

export type SelectGroupProps = WithClassName<SelectPrimitive.Group.Props>;

function SelectGroup({ className, ...props }: SelectGroupProps) {
  return <SelectPrimitive.Group className={cn(className)} {...props} data-slot="select-group" />;
}

export type SelectGroupLabelProps = WithClassName<SelectPrimitive.GroupLabel.Props>;

function SelectGroupLabel({ className, ...props }: SelectGroupLabelProps) {
  return (
    <SelectPrimitive.GroupLabel
      className={cn('asu:px-4 asu:py-2 asu:text-xs asu:font-medium asu:text-muted-foreground', className)}
      {...props}
      data-slot="select-group-label"
    />
  );
}

export type SelectSeparatorProps = WithClassName<SelectPrimitive.Separator.Props>;

function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  return (
    <SelectPrimitive.Separator
      className={cn('asu:my-1 asu:h-px asu:bg-border', className)}
      {...props}
      data-slot="select-separator"
    />
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
