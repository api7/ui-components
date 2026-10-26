'use client';

import { cn } from '@/lib/cn';
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';

export type TabsProps = Omit<TabsPrimitive.Root.Props, 'className'> & {
  className?: string;
};

function Tabs({ className, ...props }: TabsProps) {
  return (
    <TabsPrimitive.Root
      className={cn('asu:flex asu:flex-col asu:data-[orientation=vertical]:flex-row', className)}
      {...props}
      data-slot="tabs"
    />
  );
}

export type TabsListProps = Omit<TabsPrimitive.List.Props, 'className'> & {
  className?: string;
};

function TabsList({ className, children, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      className={cn(
        'asu:relative asu:flex asu:gap-8 asu:overflow-x-auto asu:shadow-[inset_0_-1px_0_0_var(--asu-border)] asu:data-[orientation=vertical]:flex-col asu:data-[orientation=vertical]:overflow-x-visible asu:data-[orientation=vertical]:shadow-[inset_-1px_0_0_0_var(--asu-border)]',
        className
      )}
      {...props}
      data-slot="tabs-list"
    >
      {children}
    </TabsPrimitive.List>
  );
}

export type TabsTriggerProps = Omit<TabsPrimitive.Tab.Props, 'className'> & {
  className?: string;
};

function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Tab
      className={cn(
        'asu:relative asu:h-10 asu:shrink-0 asu:rounded-sm asu:px-0 asu:text-sm asu:font-medium asu:whitespace-nowrap asu:text-muted-foreground asu:outline-none asu:focus-visible:ring-2 asu:focus-visible:ring-ring/40 asu:data-active:text-primary-text asu:data-disabled:opacity-50',
        // The line under the selected tab is drawn on the tab itself, so it is where the text is whatever the font and the
        // width of the tab are, with no script to measure it (a measure made before the font has loaded is wrong).
        'asu:after:pointer-events-none asu:after:absolute asu:after:inset-x-[-10px] asu:after:bottom-0 asu:after:hidden asu:after:h-0.5 asu:after:bg-primary asu:after:content-[""] asu:data-active:after:block asu:data-[orientation=vertical]:after:inset-x-auto asu:data-[orientation=vertical]:after:inset-y-[-10px] asu:data-[orientation=vertical]:after:right-[-1px] asu:data-[orientation=vertical]:after:bottom-auto asu:data-[orientation=vertical]:after:h-auto asu:data-[orientation=vertical]:after:w-0.5',
        className
      )}
      {...props}
      data-slot="tabs-trigger"
    />
  );
}

export type TabsContentProps = Omit<TabsPrimitive.Panel.Props, 'className'> & {
  className?: string;
};

function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <TabsPrimitive.Panel
      className={cn(
        'asu:pt-4 asu:outline-none asu:data-[orientation=vertical]:pt-0 asu:data-[orientation=vertical]:pl-4',
        className
      )}
      {...props}
      data-slot="tabs-content"
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
