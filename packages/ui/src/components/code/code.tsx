'use client';

import { CopyButton } from './copy-button';
import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

export interface CodeProps extends Omit<ComponentProps<'code'>, 'children'> {
  children: string;
  /** Show a copy button beside the inline code. Defaults to false. */
  copyable?: boolean;
  /** Text to copy instead of the displayed code, including an empty string. */
  copyValue?: string;
}

export function Code({ children, copyable = false, copyValue, className, ...props }: CodeProps) {
  return (
    <code
      className={cn(
        'inline-flex max-w-full items-center gap-1 rounded-sm bg-muted px-1 py-0.5 align-baseline font-mono text-xs text-foreground',
        className
      )}
      {...props}
      data-slot="code"
    >
      <span className="min-w-0 whitespace-pre-wrap wrap-anywhere">{children}</span>
      {copyable && <CopyButton value={copyValue ?? children} className="size-5" />}
    </code>
  );
}
