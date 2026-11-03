'use client';

import { Button, type ButtonProps } from '@/components/button/button';
import { useMessages } from '@/config/config-provider';
import { useClipboard } from '@/hooks/use-clipboard';
import { Check, Copy, TriangleAlert } from 'lucide-react';

type CopyButtonProps = Pick<ButtonProps, 'className'> & { value: string };

function CopyButtonContent({ value, className }: CopyButtonProps) {
  const { copy, status } = useClipboard();
  const { code: messages } = useMessages();
  const label = status === 'copied' ? messages.copied : status === 'error' ? messages.copyError : messages.copy;
  const Icon = status === 'copied' ? Check : status === 'error' ? TriangleAlert : Copy;
  return (
    <span className="inline-flex shrink-0 align-middle" data-slot="code-copy">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={className}
        aria-label={label}
        title={label}
        aria-busy={status === 'copying' || undefined}
        onClick={() => {
          void copy(value);
        }}
        data-status={status}
      >
        <Icon aria-hidden="true" className={status === 'error' ? 'text-destructive-text' : undefined} />
      </Button>
      <span className="sr-only" role="status" aria-live="polite">
        {status === 'copied' || status === 'error' ? label : ''}
      </span>
    </span>
  );
}

export function CopyButton(props: CopyButtonProps) {
  return <CopyButtonContent key={props.value} {...props} />;
}
