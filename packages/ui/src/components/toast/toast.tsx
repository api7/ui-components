'use client';

import { buttonVariants } from '@/components/button/button';
import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { Toast as ToastPrimitive } from '@base-ui/react/toast';
import type { ToastObject } from '@base-ui/react/toast';
import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert, X } from 'lucide-react';
import { type ReactNode, useEffect, useState, useSyncExternalStore } from 'react';

export type ToastType = 'success' | 'info' | 'warning' | 'error' | 'loading';

export const DEFAULT_TIMEOUT: Record<ToastType, number> = {
  success: 3000,
  info: 3000,
  warning: 3000,
  error: 15000,
  loading: 0,
};

export const TOAST_ICON: Record<ToastType, typeof CircleCheck> = {
  success: CircleCheck,
  info: Info,
  warning: TriangleAlert,
  error: CircleAlert,
  loading: LoaderCircle,
};

export const TOAST_ICON_CLASSNAME: Record<ToastType, string> = {
  success: 'asu:text-success',
  info: 'asu:text-info',
  warning: 'asu:text-warning',
  error: 'asu:text-destructive-text',
  loading: 'asu:text-info',
};

export const TOAST_BACKGROUND_CLASSNAME: Record<ToastType, string> = {
  success: 'asu:bg-success-subtle',
  info: 'asu:bg-info-subtle',
  warning: 'asu:bg-warning-subtle',
  error: 'asu:bg-destructive-subtle',
  loading: 'asu:bg-info-subtle',
};

const toastManager = ToastPrimitive.createToastManager();

export type ToastActionOptions = React.ComponentPropsWithoutRef<'button'>;

export interface ToastOptions {
  description?: ReactNode;
  duration?: number;
  id?: string;
  action?: ToastActionOptions;
}

export interface ToastPromiseMessage {
  title: ReactNode;
  description?: ReactNode;
}

type ToastPromiseValue = ReactNode | ToastPromiseMessage;

function isToastPromiseMessage(value: ToastPromiseValue): value is ToastPromiseMessage {
  return typeof value === 'object' && value !== null && 'title' in value;
}

function normalizePromiseMessage(type: ToastType, value: ToastPromiseValue) {
  const message = isToastPromiseMessage(value) ? value : { title: value };
  return {
    type,
    timeout: DEFAULT_TIMEOUT[type],
    title: message.title,
    description: message.description,
    priority: type === 'error' ? ('high' as const) : undefined,
  };
}

function addToast(type: ToastType, title: ReactNode, options: ToastOptions = {}) {
  const { description, duration, id, action } = options;
  return toastManager.add({
    id,
    type,
    title,
    description,
    timeout: duration ?? DEFAULT_TIMEOUT[type],
    actionProps: action,
    priority: type === 'error' ? 'high' : undefined,
  });
}

function promise<Value>(
  value: Promise<Value>,
  messages: {
    loading: ToastPromiseValue;
    success: ToastPromiseValue | ((result: Value) => ToastPromiseValue);
    error: ToastPromiseValue | ((error: unknown) => ToastPromiseValue);
  }
) {
  const { success, error } = messages;
  return toastManager.promise(value, {
    loading: normalizePromiseMessage('loading', messages.loading),
    success:
      typeof success === 'function'
        ? (result: Value) => normalizePromiseMessage('success', success(result))
        : normalizePromiseMessage('success', success),
    error:
      typeof error === 'function'
        ? (err: unknown) => normalizePromiseMessage('error', error(err))
        : normalizePromiseMessage('error', error),
  });
}

/**
 * Toast manager singleton. Call its methods from anywhere, including outside
 * React, to queue a toast rendered by the nearest mounted `<Toaster />`.
 */
export const toast = {
  success: (title: ReactNode, options?: ToastOptions) => addToast('success', title, options),
  info: (title: ReactNode, options?: ToastOptions) => addToast('info', title, options),
  warning: (title: ReactNode, options?: ToastOptions) => addToast('warning', title, options),
  error: (title: ReactNode, options?: ToastOptions) => addToast('error', title, options),
  loading: (title: ReactNode, options?: ToastOptions) => addToast('loading', title, options),
  promise,
  dismiss: (id?: string) => toastManager.close(id),
};

function ToastItem({ toast: toastObject }: { toast: ToastObject<object> }) {
  const messages = useMessages();
  const type = (toastObject.type as ToastType | undefined) ?? 'info';
  const Icon = TOAST_ICON[type];

  return (
    <ToastPrimitive.Root
      toast={toastObject}
      className={cn(
        'asu:relative asu:flex asu:gap-2 asu:rounded-md asu:p-2 asu:pr-8 asu:text-sm asu:text-foreground asu:shadow-lg asu:dark:ring-1 asu:dark:ring-border asu:data-limited:hidden',
        TOAST_BACKGROUND_CLASSNAME[type]
      )}
      data-slot="toast"
    >
      <ToastPrimitive.Content className="asu:flex asu:flex-1 asu:gap-2">
        <Icon
          aria-hidden="true"
          className={cn(
            'asu:size-4 asu:shrink-0',
            TOAST_ICON_CLASSNAME[type],
            type === 'loading' && 'asu:animate-spin'
          )}
        />
        <div className="asu:flex asu:flex-1 asu:flex-col asu:gap-0.5">
          <ToastPrimitive.Title className="asu:font-medium" />
          <ToastPrimitive.Description />
          {toastObject.actionProps && (
            <ToastPrimitive.Action
              {...toastObject.actionProps}
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'asu:mt-1 asu:self-start',
                toastObject.actionProps.className
              )}
            />
          )}
        </div>
      </ToastPrimitive.Content>
      <ToastPrimitive.Close
        aria-label={messages.toast.close}
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'icon' }),
          'asu:absolute asu:top-1 asu:right-1 asu:size-6'
        )}
      >
        <X aria-hidden="true" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager();
  return toasts.map((toastObject) => <ToastItem key={toastObject.id} toast={toastObject} />);
}

export interface ToasterProps {
  /**
   * Maximum number of toasts displayed at once; older toasts beyond the
   * limit stay mounted (`data-limited`) instead of being removed.
   */
  limit?: number;
}

// Every mounted `<Toaster />` subscribes to the same `toastManager`, so only the earliest one
// renders; later ones stay idle and take over in order when it unmounts.
const mountedToasters: symbol[] = [];
const toasterListeners = new Set<() => void>();

function registerToaster(id: symbol) {
  mountedToasters.push(id);
  toasterListeners.forEach((listener) => listener());
  return () => {
    mountedToasters.splice(mountedToasters.indexOf(id), 1);
    toasterListeners.forEach((listener) => listener());
  };
}

function subscribeToasters(listener: () => void) {
  toasterListeners.add(listener);
  return () => {
    toasterListeners.delete(listener);
  };
}

function getActiveToaster() {
  return mountedToasters[0] ?? null;
}

/**
 * Renders toasts queued through `toast`. Mount it once near the app root; if several are
 * mounted, only the first one renders and the rest take over in order when it unmounts.
 */
function Toaster({ limit = 3 }: ToasterProps) {
  const [id] = useState(() => Symbol('toaster'));
  const activeToaster = useSyncExternalStore(subscribeToasters, getActiveToaster, () => null);

  useEffect(() => registerToaster(id), [id]);

  if (activeToaster !== id) {
    return null;
  }

  return (
    <ToastPrimitive.Provider toastManager={toastManager} limit={limit}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          // The one intentional z-index in this package: toasts must sit above modal
          // Dialog/Drawer backdrops, mirroring the legacy antd message layer.
          className="asu:fixed asu:top-4 asu:right-4 asu:z-[1010] asu:flex asu:w-90 asu:max-w-[calc(100vw-2rem)] asu:flex-col asu:gap-2"
          data-slot="toaster"
        >
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}

// Exposed alongside `toast` so tests can inspect the queued ToastObject (e.g. its
// resolved `timeout`/`priority`) instead of re-deriving it from the DOM.
export { Toaster, toastManager };
