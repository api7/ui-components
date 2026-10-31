'use client';

import { cn } from '@/lib/cn';
import { popupClassName, popupLayerClassName } from '@/lib/popup';
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';

type WithClassName<P> = Omit<P, 'className'> & { className?: string };

const Popover = PopoverPrimitive.Root;

export type PopoverTriggerProps = WithClassName<PopoverPrimitive.Trigger.Props>;

function PopoverTrigger({ className, ...props }: PopoverTriggerProps) {
  return <PopoverPrimitive.Trigger className={className} {...props} data-slot="popover-trigger" />;
}

export type PopoverContentProps = WithClassName<PopoverPrimitive.Popup.Props> & {
  side?: PopoverPrimitive.Positioner.Props['side'];
  sideOffset?: PopoverPrimitive.Positioner.Props['sideOffset'];
  align?: PopoverPrimitive.Positioner.Props['align'];
};

function PopoverContent({
  className,
  side = 'bottom',
  sideOffset = 4,
  align = 'start',
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner className={popupLayerClassName} side={side} sideOffset={sideOffset} align={align}>
        <PopoverPrimitive.Popup
          className={cn(popupClassName, 'w-72 max-w-[calc(100vw-2rem)] p-3', className)}
          {...props}
          data-slot="popover-content"
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export type PopoverArrowProps = WithClassName<PopoverPrimitive.Arrow.Props>;

function PopoverArrow({ className, ...props }: PopoverArrowProps) {
  return (
    <PopoverPrimitive.Arrow
      className={cn(
        'size-3 rotate-45 bg-popover data-[side=bottom]:-top-1.5 data-[side=left]:-right-1.5 data-[side=right]:-left-1.5 data-[side=top]:-bottom-1.5 data-[side=inline-start]:-end-1.5 data-[side=inline-end]:-start-1.5',
        className
      )}
      {...props}
      data-slot="popover-arrow"
    />
  );
}

export type PopoverTitleProps = WithClassName<PopoverPrimitive.Title.Props>;

function PopoverTitle({ className, ...props }: PopoverTitleProps) {
  return (
    <PopoverPrimitive.Title className={cn('text-sm font-medium', className)} {...props} data-slot="popover-title" />
  );
}

export type PopoverDescriptionProps = WithClassName<PopoverPrimitive.Description.Props>;

function PopoverDescription({ className, ...props }: PopoverDescriptionProps) {
  return (
    <PopoverPrimitive.Description
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
      data-slot="popover-description"
    />
  );
}

export type PopoverCloseProps = WithClassName<PopoverPrimitive.Close.Props>;

function PopoverClose({ className, ...props }: PopoverCloseProps) {
  return <PopoverPrimitive.Close className={className} {...props} data-slot="popover-close" />;
}

export { Popover, PopoverArrow, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger };
