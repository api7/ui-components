import { CodeBlock } from './code-block';
import { Code } from '@/components/code/code';
import { ConfigProvider } from '@/config/config-provider';
import { wcagContrast } from 'culori';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

beforeEach(() => {
  vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.removeAttribute('data-theme');
});

describe('Code and CodeBlock', () => {
  it('renders inline code without a copy button by default and forwards native props', async () => {
    const ref = createRef<HTMLElement>();
    const screen = await render(
      <Code ref={ref} className="text-sm" id="inline">
        npm install
      </Code>
    );
    expect(ref.current?.tagName).toBe('CODE');
    expect(ref.current?.id).toBe('inline');
    await expect.element(screen.getByRole('button')).not.toBeInTheDocument();
    await expect.element(screen.getByText('npm install')).toBeVisible();
  });

  it('copies inline code with the keyboard without submitting a surrounding form', async () => {
    const submit = vi.fn((event) => event.preventDefault());
    const screen = await render(
      <form onSubmit={submit}>
        <Code copyable>npm install</Code>
      </form>
    );
    const button = screen.getByRole('button', { name: 'Copy code' });
    (button.element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('npm install');
    await expect.element(screen.getByRole('status')).toHaveTextContent('Copied');
    expect(submit).not.toHaveBeenCalled();
  });

  it('copies the original source without line numbers or changed whitespace', async () => {
    const code = 'const value = "<script>";\r\n\r\n  value;\n';
    const screen = await render(<CodeBlock code={code} language="javascript" showLineNumbers />);
    expect(screen.container.querySelector('pre code')?.textContent?.replace(/[1-4]/g, '')).toBe(code);
    await screen.getByRole('button', { name: 'Copy code' }).click();
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(code);
    expect(screen.container.querySelector('script')).toBeNull();
    expect(screen.container.querySelectorAll('[data-slot="code-block-line-number"]')).toHaveLength(4);
    for (const number of screen.container.querySelectorAll('[data-slot="code-block-line-number"]')) {
      expect(number.getAttribute('aria-hidden')).toBe('true');
      expect(getComputedStyle(number).userSelect).toBe('none');
    }
  });

  it.each(['secret value', ''])('allows a copy value override of %j', async (copyValue) => {
    const screen = await render(<CodeBlock code="redacted" copyValue={copyValue} />);
    await screen.getByRole('button', { name: 'Copy code' }).click();
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(copyValue);
    expect(screen.container.querySelector('pre code')?.textContent).toBe('redacted');
  });

  it('resets copied feedback when the copy value changes', async () => {
    const screen = await render(
      <Code copyable copyValue="first">
        masked
      </Code>
    );
    await screen.getByRole('button', { name: 'Copy code' }).click();
    await expect.element(screen.getByRole('button', { name: 'Copied' })).toBeVisible();
    await screen.rerender(
      <Code copyable copyValue="second">
        masked
      </Code>
    );
    await screen.getByRole('button', { name: 'Copy code' }).click();
    expect(navigator.clipboard.writeText).toHaveBeenLastCalledWith('second');
  });

  it('localizes feedback and accepts partial message overrides', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN" messages={{ code: { copied: 'Done' } }}>
        <CodeBlock code="text" />
      </ConfigProvider>
    );
    await screen.getByRole('button', { name: '复制代码' }).click();
    await expect.element(screen.getByRole('status')).toHaveTextContent('Done');
  });

  it('reports failure and allows retry when both clipboard paths fail', async () => {
    vi.mocked(navigator.clipboard.writeText).mockRejectedValue(new Error('Denied'));
    vi.spyOn(document, 'execCommand').mockReturnValue(false);
    const screen = await render(<CodeBlock code="text" />);
    await screen.getByRole('button', { name: 'Copy code' }).click();
    await expect.element(screen.getByRole('status')).toHaveTextContent('Copy failed. Try again.');
    vi.mocked(navigator.clipboard.writeText).mockResolvedValue(undefined);
    await screen.getByRole('button', { name: 'Copy failed. Try again.' }).click();
    await expect.element(screen.getByRole('status')).toHaveTextContent('Copied');
  });

  it('renders empty and unknown-language code safely without optional controls', async () => {
    const screen = await render(
      <CodeBlock code={'<img src=x onerror="alert(1)">'} language="unknown" copyable={false} />
    );
    expect(screen.container.querySelector('img')).toBeNull();
    expect(screen.container.querySelector('code')?.textContent).toBe('<img src=x onerror="alert(1)">');
    await expect.element(screen.getByRole('button')).not.toBeInTheDocument();
    expect(screen.container.querySelector('[data-slot="code-block-line-number"]')).toBeNull();
    await screen.rerender(<CodeBlock code="" copyable={false} />);
    expect(screen.container.querySelector('code')?.textContent).toBe('');
  });

  it('keeps long lines inside a narrow container and supports wrapping', async () => {
    const code = `https://example.com/${'a'.repeat(160)}`;
    const screen = await render(
      <div style={{ width: 240 }}>
        <CodeBlock code={code} />
      </div>
    );
    const pre = screen.container.querySelector('pre')!;
    const button = screen.getByRole('button', { name: 'Copy code' }).element();
    expect(pre.scrollWidth).toBeGreaterThan(pre.clientWidth);
    expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(
      screen.container.firstElementChild!.getBoundingClientRect().right
    );
    const height = pre.getBoundingClientRect().height;
    await screen.rerender(
      <div style={{ width: 240 }}>
        <CodeBlock code={code} wrapLines showLineNumbers />
      </div>
    );
    expect(pre.scrollWidth).toBe(pre.clientWidth);
    expect(pre.getBoundingClientRect().height).toBeGreaterThan(height);
  });

  it('allows naming and sizing the keyboard-scrollable pre element', async () => {
    const ref = createRef<HTMLPreElement>();
    await render(
      <CodeBlock code={'line\n'.repeat(30)} preProps={{ ref, 'aria-label': 'Example', style: { maxHeight: 120 } }} />
    );
    expect(ref.current?.getAttribute('aria-label')).toBe('Example');
    expect(ref.current?.tabIndex).toBe(0);
    expect(ref.current?.clientHeight).toBe(120);
    expect(ref.current!.scrollHeight).toBeGreaterThan(120);
  });

  it.each(['light', 'dark'])('keeps highlighted tokens readable in %s', async (theme) => {
    document.documentElement.dataset.theme = theme;
    const screen = await render(
      <CodeBlock code={'// Example\nconst name = "demo";\nconsole.log(42);'} language="javascript" showLineNumbers />
    );
    const root = screen.container.querySelector('[data-slot="code-block"]')!;
    const background = getComputedStyle(root).backgroundColor;
    const tokens = screen.container.querySelectorAll('code span[class*="text-"]');
    expect(tokens.length).toBeGreaterThan(4);
    for (const token of tokens)
      expect(wcagContrast(getComputedStyle(token).color, background)).toBeGreaterThanOrEqual(4.5);
  });
});
