'use client';

import { highlightLines, tokenClassName } from './highlight';
import { CopyButton } from '@/components/code/copy-button';
import { cn } from '@/lib/cn';
import { type ComponentProps, useMemo } from 'react';

export interface CodeBlockProps extends Omit<ComponentProps<'div'>, 'children'> {
  code: string;
  /** Syntax language or alias. Unknown languages render as plain text. */
  language?: string;
  /** Show a copy button. Defaults to true. */
  copyable?: boolean;
  /** Text to copy instead of the displayed code, including an empty string. */
  copyValue?: string;
  showLineNumbers?: boolean;
  /** Wrap long lines instead of scrolling horizontally. */
  wrapLines?: boolean;
  /** Props for the scrollable pre element, including its accessible name and maximum height. */
  preProps?: ComponentProps<'pre'>;
}

export function CodeBlock({
  code,
  language = 'text',
  copyable = true,
  copyValue,
  showLineNumbers = false,
  wrapLines = false,
  preProps,
  className,
  ...props
}: CodeBlockProps) {
  const lines = useMemo(() => highlightLines(code, language), [code, language]);
  return (
    <div
      className={cn(
        'flex min-w-0 max-w-full items-start overflow-hidden rounded-lg bg-muted text-foreground',
        className
      )}
      {...props}
      data-slot="code-block"
    >
      <pre
        // Keyboard users need to focus the scroll container to read long lines.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        {...preProps}
        className={cn(
          'm-0 min-w-0 flex-1 overflow-auto p-3 font-mono text-sm leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset',
          preProps?.className
        )}
        data-slot="code-block-pre"
      >
        <code
          className={cn('block', wrapLines ? 'whitespace-pre-wrap wrap-anywhere' : 'w-max min-w-full whitespace-pre')}
        >
          {lines.map((line, index) => (
            <span key={index} className="flex min-h-6" data-slot="code-block-line">
              {showLineNumbers && (
                <span
                  aria-hidden="true"
                  className="me-4 shrink-0 text-end text-muted-foreground select-none"
                  style={{ width: `${String(lines.length).length}ch` }}
                  data-slot="code-block-line-number"
                >
                  {index + 1}
                </span>
              )}
              <span className="min-w-0 flex-1">
                {line.map((token, tokenIndex) => (
                  <span key={tokenIndex} className={tokenClassName(token.types)}>
                    {token.content}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </code>
      </pre>
      {copyable && <CopyButton value={copyValue ?? code} className="m-1" />}
    </div>
  );
}
