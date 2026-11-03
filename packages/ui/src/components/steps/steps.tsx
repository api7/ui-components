'use client';

import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { Check, X } from 'lucide-react';
import { useId, type ComponentProps, type Key, type ReactNode } from 'react';

export type StepsStatus = 'wait' | 'process' | 'finish' | 'error';

export interface StepsItem {
  key?: Key;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  status?: StepsStatus;
  disabled?: boolean;
}

export interface StepsProps extends Omit<ComponentProps<'ol'>, 'children'> {
  items: readonly StepsItem[];
  /** Zero-based active step. Set to items.length to mark every step complete. */
  current?: number;
  /** Status of the current step. An item's status takes precedence. */
  status?: StepsStatus;
  orientation?: 'horizontal' | 'vertical';
  /** Enables step buttons. The caller decides when to update current. */
  onStepChange?: (index: number) => void;
  disabled?: boolean;
}

function Steps({
  items,
  current = 0,
  status = 'process',
  orientation = 'horizontal',
  onStepChange,
  disabled = false,
  className,
  ...props
}: StepsProps) {
  const messages = useMessages();
  const id = useId();
  const active = Number.isFinite(current) ? Math.min(items.length, Math.max(0, Math.floor(current))) : 0;
  const vertical = orientation === 'vertical';

  return (
    // eslint-disable-next-line jsx-a11y/no-redundant-roles -- Keep list semantics in Safari when list markers are hidden.
    <ol
      aria-label={messages.steps.label}
      role="list"
      className={cn('m-0 flex list-none p-1 text-sm', vertical && 'flex-col', className)}
      {...props}
      data-slot="steps"
      data-orientation={orientation}
    >
      {items.map((item, index) => {
        const itemStatus = item.status ?? (index < active ? 'finish' : index === active ? status : 'wait');
        const isCurrent = index === active;
        const isDisabled = disabled || item.disabled;
        const titleId = `${id}-${index}-title`;
        const statusId = `${id}-${index}-status`;
        const descriptionId = `${id}-${index}-description`;
        const hasDescription = item.description != null;
        const contentClassName = cn(
          'relative flex min-w-0 gap-2',
          vertical ? 'items-start text-start' : 'flex-col items-center text-center',
          itemStatus === 'process'
            ? 'text-primary-text'
            : itemStatus === 'error'
              ? 'text-destructive-text'
              : itemStatus === 'finish'
                ? 'text-foreground'
                : 'text-muted-foreground'
        );
        const content = (
          <>
            <span
              aria-hidden="true"
              className={cn(
                'relative flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-border bg-background text-muted-foreground [&>svg]:size-3.5',
                (itemStatus === 'process' || itemStatus === 'finish') &&
                  'border-primary-text bg-info-subtle text-primary-text',
                itemStatus === 'process' && 'ring-4 ring-info-subtle',
                itemStatus === 'error' && 'border-destructive-text bg-destructive-subtle text-destructive-text'
              )}
              data-slot="steps-indicator"
            >
              {item.icon ??
                (itemStatus === 'finish' ? (
                  <Check />
                ) : itemStatus === 'error' ? (
                  <X />
                ) : (
                  <span className="size-2 rounded-full bg-current" />
                ))}
            </span>
            <span className={cn('min-w-0 break-words', vertical ? 'pt-0.5' : 'w-full px-2')}>
              <span id={titleId} className={cn('block', isCurrent && 'font-medium')} data-slot="steps-title">
                {item.title}
              </span>
              <span id={statusId} className="sr-only">
                {messages.steps[itemStatus]}
              </span>
              {hasDescription && (
                <span
                  id={descriptionId}
                  className="mt-1 block text-xs text-muted-foreground"
                  data-slot="steps-description"
                >
                  {item.description}
                </span>
              )}
            </span>
          </>
        );

        return (
          <li
            key={item.key ?? index}
            className={cn('relative min-w-0', vertical ? 'pb-6 last:pb-0' : 'flex-1')}
            aria-current={!onStepChange && isCurrent ? 'step' : undefined}
            data-slot="steps-item"
            data-status={itemStatus}
            data-disabled={isDisabled || undefined}
          >
            {index < items.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute bg-border',
                  vertical
                    ? 'start-3 top-3 h-full w-0.5 -translate-x-1/2 rtl:translate-x-1/2'
                    : 'start-1/2 top-3 h-0.5 w-full -translate-y-1/2',
                  itemStatus === 'finish' && 'bg-primary'
                )}
                data-slot="steps-separator"
              />
            )}
            {onStepChange ? (
              <button
                type="button"
                className={cn(
                  contentClassName,
                  'w-full rounded-md border-0 bg-transparent p-0 outline-none enabled:cursor-pointer enabled:hover:underline focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50'
                )}
                disabled={isDisabled}
                aria-current={isCurrent ? 'step' : undefined}
                aria-labelledby={titleId}
                aria-describedby={[statusId, hasDescription && descriptionId].filter(Boolean).join(' ')}
                onClick={() => {
                  if (!isCurrent) onStepChange(index);
                }}
                data-slot="steps-trigger"
              >
                {content}
              </button>
            ) : (
              <div className={contentClassName}>{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export { Steps };
