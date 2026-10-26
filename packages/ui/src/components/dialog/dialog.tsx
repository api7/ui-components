'use client';

import { Button } from '@/components/button/button';
import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { XIcon } from 'lucide-react';
import { createContext, type ComponentProps, useContext } from 'react';

type WithClassName<P> = Omit<P, 'className'> & { className?: string };

export type DialogProps = DialogPrimitive.Root.Props;

// Tracks the Root's `modal` value so DialogContent can skip the Backdrop for
// non-modal dialogs, leaving the page behind the dialog interactive.
const DialogModalContext = createContext<DialogProps['modal']>(true);

function Dialog({ modal = true, ...props }: DialogProps) {
  return (
    <DialogModalContext.Provider value={modal}>
      <DialogPrimitive.Root modal={modal} {...props} />
    </DialogModalContext.Provider>
  );
}

export type DialogTriggerProps = WithClassName<DialogPrimitive.Trigger.Props>;

function DialogTrigger({ className, ...props }: DialogTriggerProps) {
  return <DialogPrimitive.Trigger className={className} {...props} data-slot="dialog-trigger" />;
}

const dialogContentSizeClassName = {
  sm: 'asu:max-w-md',
  md: 'asu:max-w-xl',
  lg: 'asu:max-w-3xl',
} as const;

export type DialogContentProps = WithClassName<DialogPrimitive.Popup.Props> & {
  showCloseButton?: boolean;
  closeLabel?: string;
  size?: 'sm' | 'md' | 'lg';
};

function DialogContent({
  className,
  showCloseButton = true,
  closeLabel,
  size = 'md',
  children,
  ...props
}: DialogContentProps) {
  const messages = useMessages();
  const modal = useContext(DialogModalContext);
  // Only a fully modal dialog gets a Backdrop; `modal="trap-focus"` traps focus without
  // dimming or blocking the page, same as `modal={false}`.
  const showBackdrop = modal === true;
  return (
    <DialogPrimitive.Portal>
      {showBackdrop && (
        <DialogPrimitive.Backdrop
          className="asu:fixed asu:inset-0 asu:bg-overlay asu:transition-opacity asu:duration-150 asu:motion-reduce:transition-none asu:data-ending-style:opacity-0 asu:data-starting-style:opacity-0"
          data-slot="dialog-backdrop"
        />
      )}
      <DialogPrimitive.Popup
        className={cn(
          'asu:fixed asu:top-1/2 asu:left-1/2 asu:flex asu:max-h-[calc(100vh-4rem)] asu:w-[calc(100vw-2rem)] asu:-translate-x-1/2 asu:-translate-y-1/2 asu:flex-col asu:rounded-md asu:bg-background asu:text-foreground asu:shadow-lg asu:dark:ring-1 asu:dark:ring-border asu:outline-none asu:transition-[opacity,scale] asu:duration-150 asu:motion-reduce:transition-none asu:data-starting-style:scale-95 asu:data-starting-style:opacity-0 asu:data-ending-style:scale-95 asu:data-ending-style:opacity-0',
          dialogContentSizeClassName[size],
          className
        )}
        {...props}
        data-slot="dialog-content"
      >
        {showCloseButton && (
          <DialogPrimitive.Close
            className="asu:absolute asu:top-3 asu:right-4"
            render={<Button variant="ghost" size="icon" />}
            aria-label={closeLabel ?? messages.dialog.close}
          >
            <XIcon aria-hidden="true" />
          </DialogPrimitive.Close>
        )}
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}

export type DialogHeaderProps = ComponentProps<'div'>;

function DialogHeader({ className, ...props }: DialogHeaderProps) {
  return (
    <div
      className={cn('asu:flex asu:flex-col asu:gap-1 asu:border-b asu:border-border asu:p-4 asu:pr-12', className)}
      {...props}
      data-slot="dialog-header"
    />
  );
}

export type DialogTitleProps = WithClassName<DialogPrimitive.Title.Props>;

function DialogTitle({ className, ...props }: DialogTitleProps) {
  return (
    <DialogPrimitive.Title
      className={cn('asu:text-lg asu:font-medium asu:text-foreground', className)}
      {...props}
      data-slot="dialog-title"
    />
  );
}

export type DialogDescriptionProps = WithClassName<DialogPrimitive.Description.Props>;

function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return (
    <DialogPrimitive.Description
      className={cn('asu:text-sm asu:text-muted-foreground', className)}
      {...props}
      data-slot="dialog-description"
    />
  );
}

export type DialogBodyProps = ComponentProps<'div'>;

function DialogBody({ className, ...props }: DialogBodyProps) {
  return (
    <div
      className={cn('asu:max-h-[596px] asu:overflow-y-auto asu:p-6', className)}
      {...props}
      data-slot="dialog-body"
    />
  );
}

export type DialogFooterProps = ComponentProps<'div'>;

function DialogFooter({ className, ...props }: DialogFooterProps) {
  return (
    <div
      className={cn(
        'asu:flex asu:items-center asu:justify-end asu:gap-3 asu:border-t asu:border-border asu:px-6 asu:py-4',
        className
      )}
      {...props}
      data-slot="dialog-footer"
    />
  );
}

export type DialogCloseProps = WithClassName<DialogPrimitive.Close.Props>;

function DialogClose({ className, ...props }: DialogCloseProps) {
  return <DialogPrimitive.Close className={className} {...props} data-slot="dialog-close" />;
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
};
