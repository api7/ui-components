'use client';

import { Button } from '@/components/button/button';
import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';
import { XIcon } from 'lucide-react';
import { createContext, type ComponentProps, useContext } from 'react';

type WithClassName<P> = Omit<P, 'className'> & { className?: string };

export type DrawerProps = DrawerPrimitive.Root.Props;

// Tracks the Root's `modal` value so DrawerContent can render the non-modal
// layout Base UI documents: no Backdrop, a pointer-events-none Viewport, and a
// pointer-events-auto Popup, keeping the page behind the drawer interactive.
const DrawerModalContext = createContext<DrawerProps['modal']>(true);

function Drawer({ swipeDirection = 'right', modal = true, ...props }: DrawerProps) {
  return (
    <DrawerModalContext.Provider value={modal}>
      <DrawerPrimitive.Root swipeDirection={swipeDirection} modal={modal} {...props} />
    </DrawerModalContext.Provider>
  );
}

export type DrawerTriggerProps = WithClassName<DrawerPrimitive.Trigger.Props>;

function DrawerTrigger({ className, ...props }: DrawerTriggerProps) {
  return <DrawerPrimitive.Trigger className={className} {...props} data-slot="drawer-trigger" />;
}

const drawerContentSizeClassName = {
  md: 'w-[588px] max-w-[100vw]',
  lg: 'w-[748px] max-w-[100vw]',
  full: 'w-[90vw] max-w-[100vw]',
} as const;

export type DrawerContentProps = WithClassName<DrawerPrimitive.Popup.Props> & {
  showCloseButton?: boolean;
  closeLabel?: string;
  size?: 'md' | 'lg' | 'full';
};

function DrawerContent({
  className,
  showCloseButton = true,
  closeLabel,
  size = 'md',
  children,
  ...props
}: DrawerContentProps) {
  const messages = useMessages();
  const modal = useContext(DrawerModalContext);
  // Only a fully modal drawer gets a Backdrop and a pointer-blocking Viewport;
  // `modal="trap-focus"` traps focus without dimming or blocking the page, same as `modal={false}`.
  const isNonModal = modal !== true;
  const showBackdrop = !isNonModal;
  return (
    <DrawerPrimitive.Portal>
      {showBackdrop && (
        <DrawerPrimitive.Backdrop
          className="fixed inset-0 z-50 bg-overlay transition-opacity duration-150 motion-reduce:transition-none data-ending-style:opacity-0 data-starting-style:opacity-0"
          data-slot="drawer-backdrop"
        />
      )}
      <DrawerPrimitive.Viewport
        className={cn('fixed inset-0 z-50', isNonModal && 'pointer-events-none')}
        data-slot="drawer-viewport"
      >
        <DrawerPrimitive.Popup
          className={cn(
            'fixed inset-y-0 right-0 flex h-full flex-col bg-background text-foreground shadow-lg dark:ring-1 dark:ring-border outline-none transition-transform duration-200 motion-reduce:transition-none data-ending-style:translate-x-full data-starting-style:translate-x-full',
            isNonModal && 'pointer-events-auto',
            drawerContentSizeClassName[size],
            className
          )}
          {...props}
          data-slot="drawer-content"
        >
          {showCloseButton && (
            <DrawerPrimitive.Close
              className="absolute top-3 right-4"
              render={<Button variant="ghost" size="icon" />}
              aria-label={closeLabel ?? messages.drawer.close}
            >
              <XIcon aria-hidden="true" />
            </DrawerPrimitive.Close>
          )}
          {children}
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  );
}

export type DrawerHeaderProps = ComponentProps<'div'>;

function DrawerHeader({ className, ...props }: DrawerHeaderProps) {
  return (
    <div
      className={cn('flex flex-col gap-1 border-b border-border px-6 py-4 pr-12', className)}
      {...props}
      data-slot="drawer-header"
    />
  );
}

export type DrawerTitleProps = WithClassName<DrawerPrimitive.Title.Props>;

function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return (
    <DrawerPrimitive.Title
      className={cn('text-lg font-semibold text-foreground', className)}
      {...props}
      data-slot="drawer-title"
    />
  );
}

export type DrawerDescriptionProps = WithClassName<DrawerPrimitive.Description.Props>;

function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return (
    <DrawerPrimitive.Description
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
      data-slot="drawer-description"
    />
  );
}

export type DrawerBodyProps = ComponentProps<'div'>;

function DrawerBody({ className, ...props }: DrawerBodyProps) {
  return <div className={cn('flex-1 overflow-y-auto px-6 py-4', className)} {...props} data-slot="drawer-body" />;
}

export type DrawerFooterProps = ComponentProps<'div'>;

function DrawerFooter({ className, ...props }: DrawerFooterProps) {
  return (
    <div
      className={cn('flex items-center justify-end gap-4 border-t border-border px-6 py-3', className)}
      {...props}
      data-slot="drawer-footer"
    />
  );
}

export type DrawerCloseProps = WithClassName<DrawerPrimitive.Close.Props>;

function DrawerClose({ className, ...props }: DrawerCloseProps) {
  return <DrawerPrimitive.Close className={className} {...props} data-slot="drawer-close" />;
}

export {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
};
