import { useClipboard } from './use-clipboard';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

function Harness({ timeout = 2000 }: { timeout?: number }) {
  const { copy, reset, status, error } = useClipboard({ timeout });
  return (
    <>
      <button onClick={() => void copy('first')}>First</button>
      <button onClick={() => void copy('second')}>Second</button>
      <button onClick={reset}>Reset</button>
      <output>{status}</output>
      <span>{error?.message}</span>
    </>
  );
}

beforeEach(() => {
  vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
});
afterEach(() => vi.restoreAllMocks());

describe('useClipboard', () => {
  it('waits for the write to resolve before reporting success and expires feedback', async () => {
    let resolve!: () => void;
    vi.mocked(navigator.clipboard.writeText).mockReturnValue(
      new Promise<void>((done) => {
        resolve = done;
      })
    );
    const screen = await render(<Harness timeout={500} />);
    await screen.getByRole('button', { name: 'First' }).click();
    await expect.element(screen.getByRole('status')).toHaveTextContent('copying');
    resolve();
    await expect.element(screen.getByRole('status')).toHaveTextContent('copied');
    await expect.element(screen.getByRole('status')).toHaveTextContent('idle');
  });

  it('ignores stale writes after a newer copy or reset', async () => {
    const pending: (() => void)[] = [];
    vi.mocked(navigator.clipboard.writeText).mockImplementation(
      () => new Promise<void>((resolve) => pending.push(resolve))
    );
    const screen = await render(<Harness />);
    await screen.getByRole('button', { name: 'First' }).click();
    await screen.getByRole('button', { name: 'Second' }).click();
    pending[0]();
    await expect.element(screen.getByRole('status')).toHaveTextContent('copying');
    await screen.getByRole('button', { name: 'Reset' }).click();
    pending[1]();
    await expect.element(screen.getByRole('status')).toHaveTextContent('idle');
  });

  it('uses selection copying when the clipboard API is unavailable and restores input focus', async () => {
    vi.spyOn(navigator, 'clipboard', 'get').mockReturnValue(undefined as unknown as Clipboard);
    let fallbackValue = '';
    vi.spyOn(document, 'execCommand').mockImplementation(() => {
      fallbackValue = (document.activeElement as HTMLTextAreaElement).value;
      return true;
    });
    function InputHarness() {
      const { copy, status } = useClipboard();
      return (
        <>
          <input
            aria-label="Text"
            defaultValue="original"
            onKeyDown={(event) => {
              if (event.key === 'Enter') void copy('copied value');
            }}
          />
          <output>{status}</output>
        </>
      );
    }
    const screen = await render(<InputHarness />);
    const input = screen.getByRole('textbox').element() as HTMLInputElement;
    input.focus();
    input.setSelectionRange(1, 4);
    await userEvent.keyboard('{Enter}');
    await expect.element(screen.getByRole('status')).toHaveTextContent('copied');
    expect(fallbackValue).toBe('copied value');
    expect(document.activeElement).toBe(input);
    expect([input.selectionStart, input.selectionEnd]).toEqual([1, 4]);
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('falls back after a rejected write and reports a failed fallback', async () => {
    vi.mocked(navigator.clipboard.writeText).mockRejectedValue(new Error('Denied'));
    vi.spyOn(document, 'execCommand').mockReturnValue(false);
    const screen = await render(<Harness />);
    await screen.getByRole('button', { name: 'First' }).click();
    await expect.element(screen.getByRole('status')).toHaveTextContent('error');
    await expect.element(screen.getByText('Unable to copy to the clipboard.')).toBeVisible();
    expect(document.querySelector('textarea')).toBeNull();
    vi.mocked(document.execCommand).mockReturnValue(true);
    await screen.getByRole('button', { name: 'Second' }).click();
    await expect.element(screen.getByRole('status')).toHaveTextContent('copied');
  });
});
