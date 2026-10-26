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
  md: 'asu:w-[588px] asu:max-w-[100vw]',
  lg: 'asu:w-[748px] asu:max-w-[100vw]',
  full: 'asu:w-[90vw] asu:max-w-[100vw]',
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
          className="asu:fixed asu:inset-0 asu:bg-overlay asu:transition-opacity asu:duration-150 asu:motion-reduce:transition-none asu:data-ending-style:opacity-0 asu:data-starting-style:opacity-0"
          data-slot="drawer-backdrop"
        />
      )}
      <DrawerPrimitive.Viewport
        className={cn('asu:fixed asu:inset-0', isNonModal && 'asu:pointer-events-none')}
        data-slot="drawer-viewport"
      >
        <DrawerPrimitive.Popup
          className={cn(
            'asu:fixed asu:inset-y-0 asu:right-0 asu:flex asu:h-full asu:flex-col asu:bg-background asu:text-foreground asu:shadow-lg asu:dark:ring-1 asu:dark:ring-border asu:outline-none asu:transition-transform asu:duration-200 asu:motion-reduce:transition-none asu:data-ending-style:translate-x-full asu:data-starting-style:translate-x-full',
            isNonModal && 'asu:pointer-events-auto',
            drawerContentSizeClassName[size],
            className
          )}
          {...props}
          data-slot="drawer-content"
        >
          {showCloseButton && (
            <DrawerPrimitive.Close
              className="asu:absolute asu:top-3 asu:right-4"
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
      className={cn(
        'asu:flex asu:flex-col asu:gap-1 asu:border-b asu:border-border asu:px-6 asu:py-4 asu:pr-12',
        className
      )}
      {...props}
      data-slot="drawer-header"
    />
  );
}

export type DrawerTitleProps = WithClassName<DrawerPrimitive.Title.Props>;

function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return (
    <DrawerPrimitive.Title
      className={cn('asu:text-lg asu:font-semibold asu:text-foreground', className)}
      {...props}
      data-slot="drawer-title"
    />
  );
}

export type DrawerDescriptionProps = WithClassName<DrawerPrimitive.Description.Props>;

function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return (
    <DrawerPrimitive.Description
      className={cn('asu:text-sm asu:text-muted-foreground', className)}
      {...props}
      data-slot="drawer-description"
    />
  );
}

export type DrawerBodyProps = ComponentProps<'div'>;

function DrawerBody({ className, ...props }: DrawerBodyProps) {
  return (
    <div
      className={cn('asu:flex-1 asu:overflow-y-auto asu:px-6 asu:py-4', className)}
      {...props}
      data-slot="drawer-body"
    />
  );
}

export type DrawerFooterProps = ComponentProps<'div'>;

function DrawerFooter({ className, ...props }: DrawerFooterProps) {
  return (
    <div
      className={cn(
        'asu:flex asu:items-center asu:justify-end asu:gap-4 asu:border-t asu:border-border asu:px-6 asu:py-3',
        className
      )}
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
