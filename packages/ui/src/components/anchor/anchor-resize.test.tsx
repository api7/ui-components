import { Anchor } from './anchor';
import { expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

it('settles resize notifications when a floating popup updates its position', async () => {
  const target = document.createElement('section');
  target.id = 'resize-target';
  target.textContent = 'Section';
  const popup = document.createElement('div');
  document.body.append(target, popup);
  let notifications = 0;

  vi.stubGlobal(
    'ResizeObserver',
    class implements ResizeObserver {
      private targets = new Set<Element>();

      constructor(private callback: ResizeObserverCallback) {}

      observe(element: Element) {
        this.targets.add(element);
        // Browsers emit an initial notification for every new observation.
        queueMicrotask(() => {
          // Limit notifications so a recursive observation cycle terminates deterministically.
          if (!this.targets.has(element) || notifications >= 10) return;
          notifications += 1;
          popup.style.transform = `translateY(${notifications}px)`;
          this.callback([], this);
        });
      }

      unobserve(element: Element) {
        this.targets.delete(element);
      }

      disconnect() {
        this.targets.clear();
      }
    }
  );

  const screen = await render(<Anchor items={[{ href: '#resize-target', title: 'Section' }]} />);
  try {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    // The root and section emit their initial notifications, then settle.
    expect(notifications).toBe(2);
    await expect.element(screen.getByRole('link', { name: 'Section' })).toHaveAttribute('aria-current', 'location');
  } finally {
    await screen.unmount();
    vi.unstubAllGlobals();
    target.remove();
    popup.remove();
  }
});
