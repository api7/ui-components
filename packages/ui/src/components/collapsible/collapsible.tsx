'use client';

import { cn } from '@/lib/cn';
import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import { ChevronDown } from 'lucide-react';

export type CollapsibleProps = Omit<CollapsiblePrimitive.Root.Props, 'className'> & { className?: string };
export type CollapsibleTriggerProps = Omit<CollapsiblePrimitive.Trigger.Props, 'className'> & {
  className?: string;
};
export type CollapsibleContentProps = Omit<CollapsiblePrimitive.Panel.Props, 'className'> & {
  className?: string;
};

function Collapsible({ className, ...props }: CollapsibleProps) {
  return <CollapsiblePrimitive.Root className={cn('min-w-0', className)} {...props} data-slot="collapsible" />;
}

function CollapsibleTrigger({ className, children, ...props }: CollapsibleTriggerProps) {
  return (
    <CollapsiblePrimitive.Trigger
      className={cn(
        'inline-flex max-w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md text-start text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-panel-open:[&>[data-slot=collapsible-icon]]:rotate-180',
        className
      )}
      {...props}
      data-slot="collapsible-trigger"
    >
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
      <ChevronDown
        aria-hidden="true"
        data-slot="collapsible-icon"
        className="size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none"
      />
    </CollapsiblePrimitive.Trigger>
  );
}

function CollapsibleContent({ className, ...props }: CollapsibleContentProps) {
  return (
    <CollapsiblePrimitive.Panel
      className={cn(
        'h-[var(--collapsible-panel-height)] overflow-hidden text-sm transition-[height,opacity] duration-200 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none',
        className
      )}
      {...props}
      data-slot="collapsible-content"
    />
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
