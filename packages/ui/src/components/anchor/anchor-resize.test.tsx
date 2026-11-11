import { Anchor } from './anchor';
import { expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

it.each(['hidden', 'removed'])(
  'tracks resize observations when a target is inserted, %s, and restored',
  async (change) => {
    const container = document.createElement('div');
    const stableTarget = document.createElement('section');
    stableTarget.id = 'stable-resize-target';
    stableTarget.textContent = 'Stable section';
    const dynamicTarget = document.createElement('section');
    dynamicTarget.id = 'dynamic-resize-target';
    dynamicTarget.textContent = 'Dynamic section';
    container.append(stableTarget);
    document.body.append(container);
    const observe = vi.spyOn(ResizeObserver.prototype, 'observe');
    const unobserve = vi.spyOn(ResizeObserver.prototype, 'unobserve');
    const disconnect = vi.spyOn(ResizeObserver.prototype, 'disconnect');
    const screen = await render(
      <Anchor
        items={[
          { href: '#stable-resize-target', title: 'Stable section' },
          { href: '#dynamic-resize-target', title: 'Dynamic section' },
        ]}
        getContainer={() => container}
      />
    );

    try {
      expect(observe).toHaveBeenCalledWith(container);
      expect(observe).toHaveBeenCalledWith(stableTarget);
      expect(observe).not.toHaveBeenCalledWith(dynamicTarget);

      container.append(dynamicTarget);
      await expect.poll(() => observe.mock.calls.filter(([target]) => target === dynamicTarget).length).toBe(1);

      if (change === 'hidden') dynamicTarget.hidden = true;
      else dynamicTarget.remove();
      await expect.poll(() => unobserve.mock.calls.filter(([target]) => target === dynamicTarget).length).toBe(1);

      if (change === 'hidden') dynamicTarget.hidden = false;
      else container.append(dynamicTarget);
      await expect.poll(() => observe.mock.calls.filter(([target]) => target === dynamicTarget).length).toBe(2);

      expect(observe.mock.calls.filter(([target]) => target === container)).toHaveLength(1);
      expect(observe.mock.calls.filter(([target]) => target === stableTarget)).toHaveLength(1);
      expect(unobserve).not.toHaveBeenCalledWith(container);
      expect(unobserve).not.toHaveBeenCalledWith(stableTarget);
      expect(disconnect).not.toHaveBeenCalled();
    } finally {
      await screen.unmount();
      observe.mockRestore();
      unobserve.mockRestore();
      disconnect.mockRestore();
      container.remove();
    }
  }
);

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
