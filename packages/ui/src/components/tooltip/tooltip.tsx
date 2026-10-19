'use client';

import { cn } from '@/lib/cn';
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
};

// Base UI does not wire aria-describedby from this popup to the trigger, so the tooltip
// itself is not announced to assistive technology. Every trigger must carry its own
// accessible name instead, e.g. visible text or an aria-label on an icon-only button.
function TooltipContent({ className, side = 'top', sideOffset = 6, align, children, ...props }: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner side={side} sideOffset={sideOffset} align={align}>
        <TooltipPrimitive.Popup
          className={cn(
            'asu:rounded-sm asu:bg-tooltip asu:px-2 asu:py-1 asu:text-sm asu:leading-5 asu:text-tooltip-foreground asu:max-w-xs',
            className
          )}
          {...props}
          data-slot="tooltip-content"
        >
          {children}
          <TooltipPrimitive.Arrow
            className="asu:size-2.5 asu:rotate-45 asu:bg-tooltip asu:data-[side=bottom]:-top-1 asu:data-[side=left]:-right-1 asu:data-[side=right]:-left-1 asu:data-[side=top]:-bottom-1"
            data-slot="tooltip-arrow"
          />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
