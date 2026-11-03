'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type ClipboardStatus = 'idle' | 'copying' | 'copied' | 'error';

export interface UseClipboardOptions {
  /** How long successful copy feedback lasts, in milliseconds. */
  timeout?: number;
}

function copyWithSelection(value: string) {
  const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const selection = document.getSelection();
  const ranges = selection ? Array.from({ length: selection.rangeCount }, (_, i) => selection.getRangeAt(i)) : [];
  const input = active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement ? active : null;
  const start = input?.selectionStart;
  const end = input?.selectionEnd;
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.readOnly = true;
  textarea.style.cssText = 'position:fixed;inset:0;opacity:0;pointer-events:none;';
  (active?.closest('[role="dialog"], dialog') ?? document.body).append(textarea);
  try {
    textarea.select();
    if (!document.execCommand('copy')) throw new Error('Unable to copy to the clipboard.');
  } finally {
    textarea.remove();
    active?.focus({ preventScroll: true });
    selection?.removeAllRanges();
    ranges.forEach((range) => selection?.addRange(range));
    if (input && start != null && end != null) input.setSelectionRange(start, end);
  }
}

async function writeText(value: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // Older browsers and denied clipboard permissions may still allow a user-initiated copy.
    }
  }
  copyWithSelection(value);
}

export function useClipboard({ timeout = 2000 }: UseClipboardOptions = {}) {
  const [status, setStatus] = useState<ClipboardStatus>('idle');
  const [error, setError] = useState<Error | null>(null);
  const operation = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const reset = useCallback(() => {
    operation.current += 1;
    clearTimeout(timer.current);
    setStatus('idle');
    setError(null);
  }, []);

  useEffect(
    () => () => {
      operation.current += 1;
      clearTimeout(timer.current);
    },
    []
  );

  const copy = useCallback(
    async (value: string): Promise<boolean> => {
      const current = ++operation.current;
      clearTimeout(timer.current);
      setStatus('copying');
      setError(null);
      try {
        await writeText(value);
      } catch (cause) {
        if (current !== operation.current) return false;
        setError(cause instanceof Error ? cause : new Error('Unable to copy to the clipboard.'));
        setStatus('error');
        return false;
      }
      if (current !== operation.current) return false;
      setStatus('copied');
      timer.current = setTimeout(() => {
        if (current === operation.current) setStatus('idle');
      }, timeout);
      return true;
    },
    [timeout]
  );

  return { copy, reset, status, error };
}
