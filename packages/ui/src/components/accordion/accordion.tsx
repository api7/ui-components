'use client';

import { cn } from '@/lib/cn';
import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';
import { ChevronDown } from 'lucide-react';

export type AccordionProps<Value = string> = Omit<AccordionPrimitive.Root.Props<Value>, 'className'> & {
  className?: string;
};
export type AccordionItemProps = Omit<AccordionPrimitive.Item.Props, 'className'> & { className?: string };
export type AccordionHeaderProps = Omit<AccordionPrimitive.Header.Props, 'className'> & { className?: string };
export type AccordionTriggerProps = Omit<AccordionPrimitive.Trigger.Props, 'className'> & { className?: string };
export type AccordionContentProps = Omit<AccordionPrimitive.Panel.Props, 'className'> & {
  className?: string;
  contentClassName?: string;
};

function Accordion<Value = string>({ className, ...props }: AccordionProps<Value>) {
  return (
    <AccordionPrimitive.Root
      className={cn('flex min-w-0 flex-col gap-3', className)}
      {...props}
      data-slot="accordion"
    />
  );
}

function AccordionItem({ className, ...props }: AccordionItemProps) {
  return (
    <AccordionPrimitive.Item
      className={cn('min-w-0 rounded-lg border border-border bg-background text-foreground', className)}
      {...props}
      data-slot="accordion-item"
    />
  );
}

function AccordionHeader({ className, ...props }: AccordionHeaderProps) {
  return (
    <AccordionPrimitive.Header className={cn('flex min-w-0', className)} {...props} data-slot="accordion-header" />
  );
}

function AccordionTrigger({ className, children, ...props }: AccordionTriggerProps) {
  return (
    <AccordionPrimitive.Trigger
      className={cn(
        'flex min-h-10 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg px-4 py-2 text-start text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-panel-open:rounded-b-none data-panel-open:bg-muted data-panel-open:[&>[data-slot=accordion-icon]]:rotate-180',
        className
      )}
      {...props}
      data-slot="accordion-trigger"
    >
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
      <ChevronDown
        aria-hidden="true"
        data-slot="accordion-icon"
        className="size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none"
      />
    </AccordionPrimitive.Trigger>
  );
}

function AccordionContent({ className, contentClassName, children, ...props }: AccordionContentProps) {
  return (
    <AccordionPrimitive.Panel
      className={cn(
        'h-[var(--accordion-panel-height)] overflow-hidden text-sm transition-[height,opacity] duration-200 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none',
        className
      )}
      {...props}
      data-slot="accordion-content"
    >
      <div className={cn('px-4 pt-3 pb-4 [overflow-wrap:anywhere]', contentClassName)}>{children}</div>
    </AccordionPrimitive.Panel>
  );
}

export { Accordion, AccordionItem, AccordionHeader, AccordionTrigger, AccordionContent };
