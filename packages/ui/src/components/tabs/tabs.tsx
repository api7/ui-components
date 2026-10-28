'use client';

import { cn } from '@/lib/cn';
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';

export type TabsProps = Omit<TabsPrimitive.Root.Props, 'className'> & {
  className?: string;
};

function Tabs({ className, ...props }: TabsProps) {
  return (
    <TabsPrimitive.Root
      className={cn('flex flex-col data-[orientation=vertical]:flex-row', className)}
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
        'relative flex gap-8 overflow-x-auto shadow-[inset_0_-1px_0_0_var(--color-border)] data-[orientation=vertical]:flex-col data-[orientation=vertical]:overflow-x-visible data-[orientation=vertical]:shadow-[inset_-1px_0_0_0_var(--color-border)]',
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
        'relative h-10 shrink-0 rounded-sm px-0 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40 data-active:text-primary-text data-disabled:opacity-50',
        // The line under the selected tab is drawn on the tab itself, so it is where the text is whatever the font and the
        // width of the tab are, with no script to measure it (a measure made before the font has loaded is wrong).
        'after:pointer-events-none after:absolute after:inset-x-[-10px] after:bottom-0 after:hidden after:h-0.5 after:bg-primary after:content-[""] data-active:after:block data-[orientation=vertical]:after:inset-x-auto data-[orientation=vertical]:after:inset-y-[-10px] data-[orientation=vertical]:after:right-[-1px] data-[orientation=vertical]:after:bottom-auto data-[orientation=vertical]:after:h-auto data-[orientation=vertical]:after:w-0.5',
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
      className={cn('pt-4 outline-none data-[orientation=vertical]:pt-0 data-[orientation=vertical]:pl-4', className)}
      {...props}
      data-slot="tabs-content"
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
