import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Button } from '@/components/button/button';
import { Input } from '@/components/input/input';

function mountPage(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  return host;
}

function styleOf(host: HTMLElement, selector: string) {
  const element = host.querySelector(selector);
  if (!element) throw new Error(`No element matches ${selector}.`);
  return getComputedStyle(element);
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('library styles', () => {
  it('leaves elements outside components at browser defaults', () => {
    const host = mountPage('<h1>Title</h1><ul><li>One</li></ul><button>Native</button><p>Text</p>');
    const h1 = styleOf(host, 'h1');
    expect(parseFloat(h1.fontSize)).toBeGreaterThan(24);
    expect(parseFloat(h1.marginTop)).toBeGreaterThan(0);
    expect(styleOf(host, 'ul').listStyleType).toBe('disc');
    expect(styleOf(host, 'button').backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(parseFloat(styleOf(host, 'p').marginTop)).toBeGreaterThan(0);
    expect(getComputedStyle(document.body).fontFamily).not.toContain('Inter');
  });

  it('resets and styles elements inside components', async () => {
    const screen = await render(
      <div>
        <Button>Save</Button>
        <Input aria-label="Name" />
      </div>,
    );
    const button = screen.getByRole('button', { name: 'Save' }).element();
    const input = screen.getByRole('textbox', { name: 'Name' }).element();
    expect(getComputedStyle(button).boxSizing).toBe('border-box');
    expect(getComputedStyle(button).fontFamily).toContain('Inter');
    expect(getComputedStyle(input).borderTopStyle).toBe('solid');
    expect(getComputedStyle(input).boxSizing).toBe('border-box');
  });

  it('lets layered consumer utilities style app content inside components', async () => {
    const style = document.createElement('style');
    style.textContent = '@layer utilities { .app-pad { padding: 8px; margin-left: 4px; } }';
    document.head.append(style);
    try {
      const screen = await render(
        <Button>
          <span className="app-pad">Save</span>
        </Button>,
      );
      const span = screen.getByText('Save').element();
      expect(getComputedStyle(span).paddingTop).toBe('8px');
      expect(getComputedStyle(span).marginLeft).toBe('4px');
    } finally {
      style.remove();
    }
  });

  it('keeps component utilities above a consumer element rule', async () => {
    const style = document.createElement('style');
    style.textContent = 'button { background-color: rgb(255, 0, 0); }';
    document.head.append(style);
    try {
      const screen = await render(<Button>Save</Button>);
      const bg = getComputedStyle(screen.getByRole('button', { name: 'Save' }).element()).backgroundColor;
      expect(bg).not.toBe('rgb(255, 0, 0)');
    } finally {
      style.remove();
    }
  });
});
