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
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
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
          className="fixed inset-0 z-50 bg-overlay transition-opacity duration-150 motion-reduce:transition-none data-ending-style:opacity-0 data-starting-style:opacity-0"
          data-slot="dialog-backdrop"
        />
      )}
      <DialogPrimitive.Popup
        className={cn(
          'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100vh-4rem)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-md bg-background text-foreground shadow-lg dark:ring-1 dark:ring-border outline-none transition-[opacity,scale] duration-150 motion-reduce:transition-none data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0',
          dialogContentSizeClassName[size],
          className
        )}
        {...props}
        data-slot="dialog-content"
      >
        {showCloseButton && (
          <DialogPrimitive.Close
            className="absolute top-3 right-4"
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
      className={cn('flex flex-col gap-1 border-b border-border p-4 pr-12', className)}
      {...props}
      data-slot="dialog-header"
    />
  );
}

export type DialogTitleProps = WithClassName<DialogPrimitive.Title.Props>;

function DialogTitle({ className, ...props }: DialogTitleProps) {
  return (
    <DialogPrimitive.Title
      className={cn('text-lg font-medium text-foreground', className)}
      {...props}
      data-slot="dialog-title"
    />
  );
}

export type DialogDescriptionProps = WithClassName<DialogPrimitive.Description.Props>;

function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return (
    <DialogPrimitive.Description
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
      data-slot="dialog-description"
    />
  );
}

export type DialogBodyProps = ComponentProps<'div'>;

function DialogBody({ className, ...props }: DialogBodyProps) {
  return <div className={cn('max-h-[596px] overflow-y-auto p-6', className)} {...props} data-slot="dialog-body" />;
}

export type DialogFooterProps = ComponentProps<'div'>;

function DialogFooter({ className, ...props }: DialogFooterProps) {
  return (
    <div
      className={cn('flex items-center justify-end gap-3 border-t border-border px-6 py-4', className)}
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
