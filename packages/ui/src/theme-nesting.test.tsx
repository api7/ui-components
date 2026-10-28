import { resolveRef, themes, type SemanticToken } from '@/tokens/semantic';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';

const html = document.documentElement;

// Computed colors come back as `rgb(r, g, b)`, so the expected token values are converted the same way.
function rgb(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}

function expected(theme: 'light' | 'dark', token: SemanticToken): string {
  return rgb(resolveRef(themes[theme][token]));
}

function background(testId: string): string {
  return getComputedStyle(page.getByTestId(testId).element()).backgroundColor;
}

// A page with the same utility at the root, in a dark region and in a light region inside it.
async function renderRegions() {
  await render(
    <div>
      <div data-testid="root" className="bg-primary" />
      <div data-theme="dark">
        <div data-testid="dark" className="bg-primary" />
        <div data-theme="light">
          <div data-testid="nested" className="bg-primary" />
        </div>
      </div>
    </div>
  );
}

afterEach(() => {
  html.removeAttribute('data-theme');
});

describe('theme regions with an application Tailwind utility', () => {
  it('resolves the nearest region for the same utility', async () => {
    await renderRegions();
    expect(background('root')).toBe(expected('light', 'primary'));
    expect(background('dark')).toBe(expected('dark', 'primary'));
    expect(background('nested')).toBe(expected('light', 'primary'));
  });

  it('gives light without a data-theme attribute and dark with it', async () => {
    await render(<div data-testid="probe" className="dark:bg-muted" />);
    expect(background('probe')).toBe('rgba(0, 0, 0, 0)');
    html.setAttribute('data-theme', 'dark');
    expect(background('probe')).toBe(expected('dark', 'muted'));
  });

  it('follows the variables an application redeclares after the library theme', async () => {
    const style = document.createElement('style');
    style.textContent =
      ':root, [data-theme=light] { --color-primary: #ff0000; } [data-theme=dark] { --color-primary: #ffa500; }';
    document.head.append(style);
    try {
      await renderRegions();
      expect(background('root')).toBe(rgb('#ff0000'));
      expect(background('dark')).toBe(rgb('#ffa500'));
      expect(background('nested')).toBe(rgb('#ff0000'));
    } finally {
      style.remove();
    }
  });
});
