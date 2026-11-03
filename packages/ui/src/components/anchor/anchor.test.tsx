import { Anchor } from './anchor';
import type { AnchorProps } from './anchor';
import { useCallback, useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

const items = [
  { href: '#overview', title: 'Overview', children: [{ href: '#details', title: 'Details' }] },
  { href: '#finish', title: 'Finish' },
];

function Example(props: Partial<AnchorProps>) {
  const container = useRef<HTMLDivElement>(null);
  const getContainer = useCallback(() => container.current, []);
  return (
    <div>
      <Anchor items={items} getContainer={getContainer} scrollBehavior="instant" aria-label="Contents" {...props} />
      <div ref={container} data-testid="scroll-area" style={{ height: 240, overflow: 'auto', border: '3px solid' }}>
        <div style={{ paddingTop: 40 }}>
          <section id="overview" style={{ height: 320 }}>
            Overview content
          </section>
          <section id="details" style={{ height: 320 }}>
            Details content
          </section>
          <section id="finish" style={{ height: 80 }}>
            Finish content
          </section>
        </div>
      </div>
    </div>
  );
}

const initialUrl = window.location.href;
const initialHistoryState = window.history.state;

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(initialHistoryState, '', initialUrl);
  window.scrollTo({ top: 0, behavior: 'instant' });
});

describe('Anchor', () => {
  it('renders nested links and selects the first visible target before reaching it', async () => {
    const screen = await render(<Example />);
    await expect.element(screen.getByRole('navigation', { name: 'Contents' })).toBeVisible();
    const overview = screen.getByRole('link', { name: 'Overview' });
    const details = screen.getByRole('link', { name: 'Details' });
    await expect.element(overview).toHaveAttribute('aria-current', 'location');
    expect(details.element().closest('ul')?.parentElement?.tagName).toBe('LI');
    expect(parseFloat(getComputedStyle(details.element()).paddingLeft)).toBeGreaterThan(
      parseFloat(getComputedStyle(overview.element()).paddingLeft)
    );
  });

  it('scrolls inside a bordered container with the requested offset without changing the URL', async () => {
    const screen = await render(<Example targetOffset={24} />);
    const container = screen.getByTestId('scroll-area').element();
    const hash = window.location.hash;
    const historyLength = window.history.length;
    const pageTop = window.scrollY;
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    await expect.poll(() => container.scrollTop).toBeCloseTo(336, 0);
    expect(document.getElementById('details')!.getBoundingClientRect().top).toBeCloseTo(
      container.getBoundingClientRect().top + container.clientTop + 24,
      0
    );
    expect(window.scrollY).toBe(pageTop);
    expect(window.location.hash).toBe(hash);
    expect(window.history.length).toBe(historyLength);
    await expect.element(screen.getByRole('link', { name: 'Details' })).toHaveAttribute('aria-current', 'location');
  });

  it('tracks manual scrolling in both directions and selects the short final section at the bottom', async () => {
    const onActiveChange = vi.fn();
    const screen = await render(<Example targetOffset={24} onActiveChange={onActiveChange} />);
    const container = screen.getByTestId('scroll-area').element();
    await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
    container.scrollTo({ top: 336, behavior: 'instant' });
    await expect.element(screen.getByRole('link', { name: 'Details' })).toHaveAttribute('aria-current', 'location');
    container.scrollTo({ top: container.scrollHeight, behavior: 'instant' });
    await expect.element(screen.getByRole('link', { name: 'Finish' })).toHaveAttribute('aria-current', 'location');
    container.scrollTo({ top: 0, behavior: 'instant' });
    await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
    expect(onActiveChange.mock.calls.map(([href]) => href)).toEqual(['#overview', '#details', '#finish', '#overview']);
  });

  it('supports keyboard navigation and moves focus to the destination', async () => {
    const screen = await render(<Example />);
    const overview = screen.getByRole('link', { name: 'Overview' });
    overview.element().focus();
    await userEvent.tab();
    await expect.element(screen.getByRole('link', { name: 'Details' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(document.activeElement).toBe(document.getElementById('details'));
    expect(document.getElementById('details')).toHaveAttribute('tabindex', '-1');
    await expect.element(screen.getByRole('link', { name: 'Details' })).toHaveAttribute('aria-current', 'location');
    overview.element().focus();
    expect(document.getElementById('details')).not.toHaveAttribute('tabindex');
  });

  it('supports explicit hash updates while preserving router history state', async () => {
    window.history.replaceState({ key: 'example' }, '', initialUrl);
    const screen = await render(<Example updateHash />);
    const length = window.history.length;
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    expect(window.location.hash).toBe('#details');
    expect(window.history.length).toBe(length + 1);
    expect(window.history.state).toEqual({ key: 'example' });
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    expect(window.history.length).toBe(length + 1);
  });

  it('allows navigation to be cancelled', async () => {
    const onNavigate = vi.fn((event) => event.preventDefault());
    const screen = await render(<Example onNavigate={onNavigate} />);
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    expect(onNavigate).toHaveBeenCalledWith(expect.anything(), items[0].children![0]);
    expect(screen.getByTestId('scroll-area').element().scrollTop).toBe(0);
    await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
  });

  it.each(['ctrlKey', 'metaKey', 'shiftKey', 'altKey'])('leaves %s clicks to the browser', async (modifier) => {
    const screen = await render(<Example />);
    const event = new MouseEvent('click', { bubbles: true, cancelable: true, [modifier]: true });
    let prevented = true;
    const stopNativeNavigation = (event: Event) => {
      prevented = event.defaultPrevented;
      event.preventDefault();
    };
    document.addEventListener('click', stopNativeNavigation, { once: true });
    screen.getByRole('link', { name: 'Details' }).element().dispatchEvent(event);
    expect(prevented).toBe(false);
    expect(screen.getByTestId('scroll-area').element().scrollTop).toBe(0);
  });

  it('ignores missing and hidden targets and reacts when a target is revealed or removed', async () => {
    const screen = await render(<Example items={[{ href: '#missing', title: 'Missing' }, ...items]} />);
    await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
    const overview = document.getElementById('overview')!;
    overview.hidden = true;
    await expect.element(screen.getByRole('link', { name: 'Details' })).toHaveAttribute('aria-current', 'location');
    overview.hidden = false;
    await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
    overview.remove();
    await expect.element(screen.getByRole('link', { name: 'Details' })).toHaveAttribute('aria-current', 'location');
    const hash = window.location.hash;
    await userEvent.click(screen.getByRole('link', { name: 'Missing' }));
    expect(window.location.hash).toBe(hash);
  });

  it('handles encoded IDs and literal percent signs without CSS selector parsing', async () => {
    const screen = await render(
      <Example
        items={[
          { href: '#section%3A%E4%B8%80', title: 'Encoded' },
          { href: '#100%', title: 'Percent' },
        ]}
      />
    );
    document.getElementById('details')!.id = 'section:一';
    document.getElementById('finish')!.id = '100%';
    await userEvent.click(screen.getByRole('link', { name: 'Encoded' }));
    expect(document.activeElement?.id).toBe('section:一');
    await userEvent.click(screen.getByRole('link', { name: 'Percent' }));
    expect(document.activeElement?.id).toBe('100%');
  });

  it('respects reduced motion even when smooth scrolling is requested', async () => {
    const screen = await render(<Example scrollBehavior="smooth" />);
    const matchMedia = window.matchMedia.bind(window);
    vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
      query === '(prefers-reduced-motion: reduce)' ? { ...matchMedia(query), matches: true } : matchMedia(query)
    );
    const scrollTo = vi.spyOn(screen.getByTestId('scroll-area').element(), 'scrollTo');
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 360, behavior: 'instant' });
  });

  it('keeps the clicked link active throughout smooth navigation and resumes tracking afterwards', async () => {
    const onActiveChange = vi.fn();
    const screen = await render(<Example scrollBehavior="smooth" targetOffset={24} onActiveChange={onActiveChange} />);
    const container = screen.getByTestId('scroll-area').element();
    await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
    onActiveChange.mockClear();
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    await expect.poll(() => container.scrollTop).toBeCloseTo(336, 0);
    await expect.element(screen.getByRole('link', { name: 'Details' })).toHaveAttribute('aria-current', 'location');
    expect(onActiveChange.mock.calls.map(([href]) => href)).toEqual(['#details']);
    container.scrollTo({ top: 0, behavior: 'instant' });
    await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
  });

  it('uses the latest callback without rebuilding observers when the parent rerenders', async () => {
    const firstCallback = vi.fn();
    const secondCallback = vi.fn();
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
    const screen = await render(<Example onActiveChange={(href) => firstCallback(href)} />);
    await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
    disconnect.mockClear();
    await screen.rerender(<Example onActiveChange={(href) => secondCallback(href)} />);
    expect(disconnect).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    expect(secondCallback).toHaveBeenCalledWith('#details');
    expect(firstCallback).toHaveBeenCalledTimes(1);
  });

  it('resumes tracking when scrollend is unavailable', async () => {
    const screen = await render(<Example scrollBehavior="smooth" targetOffset={24} />);
    const container = screen.getByTestId('scroll-area').element();
    const hideScrollEnd = (event: Event) => event.stopImmediatePropagation();
    container.addEventListener('scrollend', hideScrollEnd, true);
    try {
      await userEvent.click(screen.getByRole('link', { name: 'Details' }));
      await expect.poll(() => container.scrollTop).toBeCloseTo(336, 0);
      container.scrollTo({ top: 0, behavior: 'instant' });
      await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
    } finally {
      container.removeEventListener('scrollend', hideScrollEnd, true);
    }
  });

  it.each(['wheel', 'touchstart', 'pointerdown', 'keydown'])(
    'resumes tracking when %s interrupts smooth navigation',
    async (type) => {
      const screen = await render(<Example scrollBehavior="smooth" targetOffset={24} />);
      const container = screen.getByTestId('scroll-area').element();
      await userEvent.click(screen.getByRole('link', { name: 'Details' }));
      container.dispatchEvent(type === 'keydown' ? new KeyboardEvent(type, { key: 'Home' }) : new Event(type));
      container.scrollTo({ top: 0, behavior: 'instant' });
      await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
      container.scrollTo({ top: 336, behavior: 'instant' });
      await expect.element(screen.getByRole('link', { name: 'Details' })).toHaveAttribute('aria-current', 'location');
    }
  );

  it('replaces a pending destination when another link is clicked', async () => {
    const onActiveChange = vi.fn();
    const screen = await render(<Example scrollBehavior="smooth" onActiveChange={onActiveChange} />);
    const container = screen.getByTestId('scroll-area').element();
    await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
    onActiveChange.mockClear();
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    await userEvent.click(screen.getByRole('link', { name: 'Finish' }));
    await expect.poll(() => container.scrollTop).toBeCloseTo(container.scrollHeight - container.clientHeight, 0);
    await expect.element(screen.getByRole('link', { name: 'Finish' })).toHaveAttribute('aria-current', 'location');
    expect(onActiveChange.mock.calls.map(([href]) => href)).toEqual(['#details', '#finish']);
  });

  it('clears pending navigation when its target disappears', async () => {
    const screen = await render(<Example scrollBehavior="smooth" />);
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    document.getElementById('details')!.hidden = true;
    await expect.element(screen.getByRole('link', { name: 'Details' })).not.toHaveAttribute('aria-current');
    const container = screen.getByTestId('scroll-area').element();
    container.scrollTo({ top: 0, behavior: 'instant' });
    await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
  });

  it('does not keep tracking or notify after unmounting during smooth navigation', async () => {
    const onActiveChange = vi.fn();
    const screen = await render(<Example scrollBehavior="smooth" onActiveChange={onActiveChange} />);
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    const container = screen.getByTestId('scroll-area').element();
    const target = document.getElementById('details')!;
    await screen.unmount();
    onActiveChange.mockClear();
    container.dispatchEvent(new Event('scroll'));
    container.dispatchEvent(new Event('scrollend'));
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(onActiveChange).not.toHaveBeenCalled();
    expect(target).not.toHaveAttribute('tabindex');
  });

  it('refreshes changed items and clears temporary focus attributes on unmount', async () => {
    const onActiveChange = vi.fn();
    const screen = await render(<Example onActiveChange={onActiveChange} />);
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    const target = document.getElementById('details')!;
    expect(target).toHaveAttribute('tabindex', '-1');
    await screen.rerender(<Example items={[]} onActiveChange={onActiveChange} />);
    await expect.poll(() => onActiveChange.mock.lastCall?.[0]).toBe('');
    await screen.unmount();
    expect(target).not.toHaveAttribute('tabindex');
    const calls = onActiveChange.mock.calls.length;
    window.dispatchEvent(new Event('resize'));
    await new Promise(requestAnimationFrame);
    expect(onActiveChange).toHaveBeenCalledTimes(calls);
  });

  it('keeps sticky and target offsets independent', async () => {
    const screen = await render(<Example offsetTop={64} targetOffset={24} />);
    const nav = screen.getByRole('navigation').element();
    expect(getComputedStyle(nav).position).toBe('sticky');
    expect(getComputedStyle(nav).top).toBe('64px');
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    expect(screen.getByTestId('scroll-area').element().scrollTop).toBeCloseTo(336, 0);
    await screen.rerender(<Example sticky={false} offsetTop={64} />);
    expect(getComputedStyle(nav).position).toBe('relative');
    expect(nav.style.top).toBe('');
    await userEvent.click(screen.getByRole('link', { name: 'Details' }));
    expect(screen.getByTestId('scroll-area').element().scrollTop).toBeCloseTo(296, 0);
  });

  it('handles empty items and excludes destinations outside the scroll container', async () => {
    const screen = await render(
      <>
        <section id="outside">Outside</section>
        <Example items={[{ href: '#outside', title: 'Outside link' }]} />
      </>
    );
    await userEvent.click(screen.getByRole('link', { name: 'Outside link' }));
    expect(document.activeElement?.id).not.toBe('outside');
    expect(screen.container.querySelector('[aria-current]')).toBeNull();
    await screen.rerender(<Example items={[]} />);
    expect(screen.container.querySelectorAll('a')).toHaveLength(0);
  });

  it.each(['instant', 'smooth'] as const)(
    'scrolls the document using window coordinates with %s behavior',
    async (scrollBehavior) => {
      const onActiveChange = vi.fn();
      const screen = await render(
        <div>
          <Anchor
            items={items}
            sticky={false}
            targetOffset={48}
            scrollBehavior={scrollBehavior}
            onActiveChange={onActiveChange}
            aria-label="Page contents"
          />
          <section id="overview" style={{ height: 1000 }}>
            Overview content
          </section>
          <section id="details" style={{ height: 1000 }}>
            Details content
          </section>
          <section id="finish" style={{ height: 1000 }}>
            Finish content
          </section>
        </div>
      );
      await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
      onActiveChange.mockClear();
      await userEvent.click(screen.getByRole('link', { name: 'Details' }));
      await expect.poll(() => document.getElementById('details')!.getBoundingClientRect().top).toBeCloseTo(48, 0);
      await expect.element(screen.getByRole('link', { name: 'Details' })).toHaveAttribute('aria-current', 'location');
      expect(onActiveChange.mock.calls.map(([href]) => href)).toEqual(['#details']);
      window.scrollTo({ top: 0, behavior: 'instant' });
      await expect.element(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'location');
    }
  );
});
