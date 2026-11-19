'use client';

import { buttonVariants } from '@/components/button/button';
import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { Toast as ToastPrimitive } from '@base-ui/react/toast';
import type { ToastObject } from '@base-ui/react/toast';
import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert, X } from 'lucide-react';
import {
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';

export type ToastType = 'success' | 'info' | 'warning' | 'error' | 'loading';

export type ToastPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

const TOAST_POSITION_CLASSNAME: Record<ToastPosition, string> = {
  'top-left': 'top-4 left-4 flex-col',
  'top-center': 'top-4 left-1/2 -translate-x-1/2 flex-col',
  'top-right': 'top-4 right-4 flex-col',
  'bottom-left': 'bottom-4 left-4 flex-col-reverse',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2 flex-col-reverse',
  'bottom-right': 'bottom-4 right-4 flex-col-reverse',
};

export interface ToastSlotState {
  /** The notification ID returned by the imperative toast methods. */
  id: string;
  /** The current notification type, including updates made by toast.promise. */
  type: ToastType;
}

type ToastElementProps<Props> = Omit<Props, 'className' | 'style'> & {
  /** Merged with the slot's default classes, with conflicting utilities replaced. */
  className?: string;
  /** Inline styles merged with Base UI's internal styles. */
  style?: CSSProperties;
  [attribute: `data-${string}`]: string | number | boolean | undefined;
};

type ToastSlot<Props> = Props | ((state: ToastSlotState) => Props);

export interface ToasterSlotProps {
  /** Props for the shared viewport, including width, accessible name, events and ref. */
  viewport?: ToastElementProps<Omit<ComponentPropsWithRef<typeof ToastPrimitive.Viewport>, 'children' | 'render'>>;
  /** Props for each notification, or a callback receiving its ID and current type. Use swipeDirection: [] to disable swipe dismissal. */
  root?: ToastSlot<
    ToastElementProps<Omit<ComponentPropsWithRef<typeof ToastPrimitive.Root>, 'toast' | 'children' | 'render'>>
  >;
  /** Props for the status SVG, or a callback receiving the notification's ID and current type. */
  icon?: ToastSlot<ToastElementProps<ComponentPropsWithRef<typeof CircleCheck>>>;
  /** Props for the title, or a callback receiving the notification's ID and current type. */
  title?: ToastSlot<ToastElementProps<Omit<ComponentPropsWithRef<typeof ToastPrimitive.Title>, 'children' | 'render'>>>;
  /** Props for the description, or a callback receiving the notification's ID and current type. */
  description?: ToastSlot<
    ToastElementProps<Omit<ComponentPropsWithRef<typeof ToastPrimitive.Description>, 'children' | 'render'>>
  >;
  /** Props for the close control, or a callback receiving the notification's ID and current type. The render prop composes a custom control; forward its props and ref to the button. */
  close?: ToastSlot<ToastElementProps<ComponentPropsWithRef<typeof ToastPrimitive.Close>>>;
}

function resolveSlot<Props>(slot: ToastSlot<Props> | undefined, state: ToastSlotState): Props | undefined {
  return typeof slot === 'function' ? (slot as (state: ToastSlotState) => Props)(state) : slot;
}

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
  success: 'text-success',
  info: 'text-info',
  warning: 'text-warning',
  error: 'text-destructive-text',
  loading: 'text-info',
};

export const TOAST_BACKGROUND_CLASSNAME: Record<ToastType, string> = {
  success: 'bg-success-subtle',
  info: 'bg-info-subtle',
  warning: 'bg-warning-subtle',
  error: 'bg-destructive-subtle',
  loading: 'bg-info-subtle',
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

function ToastItem({ toast: toastObject, slotProps }: { toast: ToastObject<object>; slotProps?: ToasterSlotProps }) {
  const messages = useMessages();
  const type = (toastObject.type as ToastType | undefined) ?? 'info';
  const Icon = TOAST_ICON[type];
  const state = { id: toastObject.id, type };
  const root = resolveSlot(slotProps?.root, state);
  const icon = resolveSlot(slotProps?.icon, state);
  const title = resolveSlot(slotProps?.title, state);
  const description = resolveSlot(slotProps?.description, state);
  const { children: closeChildren = <X aria-hidden="true" />, ...close } = resolveSlot(slotProps?.close, state) ?? {};

  return (
    <ToastPrimitive.Root
      {...root}
      toast={toastObject}
      className={cn(
        'relative flex gap-2 rounded-md p-2 pr-8 text-sm text-foreground shadow-lg dark:ring-1 dark:ring-border data-limited:hidden',
        TOAST_BACKGROUND_CLASSNAME[type],
        root?.className
      )}
      data-slot="toast"
    >
      <ToastPrimitive.Content className="flex flex-1 gap-2">
        <Icon
          aria-hidden="true"
          {...icon}
          className={cn(
            'size-4 shrink-0',
            TOAST_ICON_CLASSNAME[type],
            type === 'loading' && 'animate-spin',
            icon?.className
          )}
        />
        <div className="flex flex-1 flex-col gap-0.5">
          <ToastPrimitive.Title {...title} className={cn('font-medium', title?.className)} />
          <ToastPrimitive.Description {...description} />
          {toastObject.actionProps && (
            <ToastPrimitive.Action
              {...toastObject.actionProps}
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'mt-1 self-start',
                toastObject.actionProps.className
              )}
            />
          )}
        </div>
      </ToastPrimitive.Content>
      <ToastPrimitive.Close
        aria-label={messages.toast.close}
        {...close}
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'icon' }),
          'absolute top-1 right-1 size-6',
          close.className
        )}
      >
        {closeChildren}
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

function ToastList({ slotProps }: { slotProps?: ToasterSlotProps }) {
  const { toasts } = ToastPrimitive.useToastManager();
  return toasts.map((toastObject) => <ToastItem key={toastObject.id} toast={toastObject} slotProps={slotProps} />);
}

export interface ToasterProps {
  /**
   * Maximum number of toasts displayed at once; older toasts beyond the
   * limit stay mounted (`data-limited`) instead of being removed.
   */
  limit?: number;
  /** Viewport position. New notifications appear nearest the selected top or bottom edge. Defaults to top-right. */
  position?: ToastPosition;
  /** Customize the viewport and notification parts while retaining Base UI behavior. */
  slotProps?: ToasterSlotProps;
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
function Toaster({ limit = 3, position = 'top-right', slotProps }: ToasterProps) {
  const messages = useMessages();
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
          aria-label={messages.toast.notifications}
          {...slotProps?.viewport}
          // The one intentional z-index in this package: toasts must sit above modal
          // Dialog/Drawer backdrops, mirroring the legacy antd message layer.
          className={cn(
            'fixed z-[1010] flex w-90 max-w-[calc(100vw-2rem)] gap-2',
            TOAST_POSITION_CLASSNAME[position],
            slotProps?.viewport?.className
          )}
          data-slot="toaster"
        >
          <ToastList slotProps={slotProps} />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}

// Exposed alongside `toast` so tests can inspect the queued ToastObject (e.g. its
// resolved `timeout`/`priority`) instead of re-deriving it from the DOM.
export { Toaster, toastManager };
