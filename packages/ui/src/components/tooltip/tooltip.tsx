'use client';

import { cn } from '@/lib/cn';
import { popupLayerClassName } from '@/lib/popup';
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import { createContext, useContext } from 'react';

type WithClassName<P> = Omit<P, 'className'> & { className?: string };

const DEFAULT_TOOLTIP_DELAY = 300;

// Holds the delay configured on TooltipProvider so a nested TooltipTrigger can read it.
// Base UI's own Trigger only resolves `delay ?? providerDelay ?? 600`, and it takes its
// provider delay from context Base UI's Provider sets up internally; passing our own
// default straight to every Trigger would permanently shadow that provider value, so the
// library default has to be threaded through this context instead.
const TooltipDelayContext = createContext<number | undefined>(undefined);

const Tooltip = TooltipPrimitive.Root;

export type TooltipProviderProps = TooltipPrimitive.Provider.Props;

function TooltipProvider({ delay = DEFAULT_TOOLTIP_DELAY, children, ...props }: TooltipProviderProps) {
  return (
    <TooltipDelayContext.Provider value={delay}>
      <TooltipPrimitive.Provider delay={delay} {...props}>
        {children}
      </TooltipPrimitive.Provider>
    </TooltipDelayContext.Provider>
  );
}

export type TooltipTriggerProps = WithClassName<TooltipPrimitive.Trigger.Props>;

function TooltipTrigger({ className, delay, ...props }: TooltipTriggerProps) {
  const providerDelay = useContext(TooltipDelayContext);
  const resolvedDelay = delay ?? providerDelay ?? DEFAULT_TOOLTIP_DELAY;
  return (
    <TooltipPrimitive.Trigger className={className} delay={resolvedDelay} {...props} data-slot="tooltip-trigger" />
  );
}

export type TooltipContentProps = WithClassName<TooltipPrimitive.Popup.Props> & {
  side?: TooltipPrimitive.Positioner.Props['side'];
  sideOffset?: TooltipPrimitive.Positioner.Props['sideOffset'];
  align?: TooltipPrimitive.Positioner.Props['align'];
  /** Props for the positioning element, including its stacking layer. Defined values override the top-level positioning props. */
  positionerProps?: Omit<WithClassName<TooltipPrimitive.Positioner.Props>, 'children'>;
};

// Base UI does not wire aria-describedby from this popup to the trigger, so the tooltip
// itself is not announced to assistive technology. Every trigger must carry its own
// accessible name instead, e.g. visible text or an aria-label on an icon-only button.
function TooltipContent({
  className,
  side = 'top',
  sideOffset = 6,
  align,
  positionerProps,
  children,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        {...positionerProps}
        className={cn(popupLayerClassName, positionerProps?.className)}
        side={positionerProps?.side ?? side}
        sideOffset={positionerProps?.sideOffset ?? sideOffset}
        align={positionerProps?.align ?? align}
      >
        <TooltipPrimitive.Popup
          className={cn(
            'rounded-sm bg-tooltip px-2 py-1 text-sm leading-5 text-tooltip-foreground max-w-xs',
            className
          )}
          {...props}
          data-slot="tooltip-content"
        >
          {children}
          <TooltipPrimitive.Arrow
            className="size-2.5 rotate-45 bg-tooltip data-[side=bottom]:-top-1 data-[side=left]:-right-1 data-[side=right]:-left-1 data-[side=top]:-bottom-1"
            data-slot="tooltip-arrow"
          />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
