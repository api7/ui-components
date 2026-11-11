'use client';

import { cn } from '@/lib/cn';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentProps, MouseEvent, ReactNode } from 'react';

export interface AnchorItem {
  /** A unique fragment link to an element in the same document. */
  href: string;
  title: ReactNode;
  children?: readonly AnchorItem[];
}

export type AnchorProps = Omit<ComponentProps<'nav'>, 'children'> & {
  /** Keep the array identity stable when the items have not changed. */
  items: readonly AnchorItem[];
  /** The scrolling element. Defaults to the window. Memoize the callback to avoid rebuilding observers. */
  getContainer?: () => HTMLElement | Window | null;
  /** Keeps the navigation sticky within its containing block. Defaults to true. */
  sticky?: boolean;
  /** Sticky navigation offset in pixels. Defaults to 0. */
  offsetTop?: number;
  /** Scroll destination and active section offset in pixels. Defaults to offsetTop. */
  targetOffset?: number;
  /** Defaults to smooth. Reduced motion always uses instant scrolling. */
  scrollBehavior?: ScrollBehavior;
  /** Adds a history entry on navigation. Defaults to false. */
  updateHash?: boolean;
  onActiveChange?: (href: string) => void;
  /** Prevent the default event to cancel navigation. */
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>, item: AnchorItem) => void;
};

function flattenItems(items: readonly AnchorItem[]): AnchorItem[] {
  return items.flatMap((item) => [item, ...flattenItems(item.children ?? [])]);
}

function getTarget(href: string, container: HTMLElement | Window): HTMLElement | null {
  if (!href.startsWith('#') || href.length === 1) return null;
  let id = href.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    // A literal percent sign is also valid in an element ID.
  }
  const target = document.getElementById(id);
  if (!target || (container instanceof HTMLElement && !container.contains(target))) return null;
  if (!target.getClientRects().length || getComputedStyle(target).visibility === 'hidden') return null;
  return target;
}

function getScrollPosition(container: HTMLElement | Window) {
  if (container instanceof HTMLElement) {
    return {
      top: container.getBoundingClientRect().top + container.clientTop,
      scrollTop: container.scrollTop,
      height: container.clientHeight,
      scrollHeight: container.scrollHeight,
    };
  }
  return {
    top: 0,
    scrollTop: window.scrollY,
    height: window.innerHeight,
    scrollHeight: document.documentElement.scrollHeight,
  };
}

function trackScroll(container: HTMLElement | Window, onFinish: () => void) {
  let timeout: ReturnType<typeof setTimeout>;
  const scrollEndTarget = container instanceof HTMLElement ? container : document;
  const cleanup = () => {
    clearTimeout(timeout);
    container.removeEventListener('scroll', onScroll);
    scrollEndTarget.removeEventListener('scrollend', finish);
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      container.removeEventListener(type, interrupt);
    }
  };
  const finish = (event?: Event) => {
    if (event && event.target !== scrollEndTarget) return;
    cleanup();
    onFinish();
  };
  const onScroll = () => {
    clearTimeout(timeout);
    // Some browsers do not emit scrollend.
    timeout = setTimeout(finish, 200);
  };
  const interrupt = (event: Event) => {
    if (
      event instanceof KeyboardEvent &&
      !['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)
    )
      return;
    container.scrollTo({ top: getScrollPosition(container).scrollTop, behavior: 'instant' });
    finish();
  };
  container.addEventListener('scroll', onScroll, { passive: true });
  scrollEndTarget.addEventListener('scrollend', finish);
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    container.addEventListener(type, interrupt, { passive: true });
  }
  onScroll();
  return cleanup;
}

function Anchor({
  items,
  getContainer,
  sticky = true,
  offsetTop = 0,
  targetOffset = offsetTop,
  scrollBehavior = 'smooth',
  updateHash = false,
  onActiveChange,
  onNavigate,
  className,
  style,
  ...props
}: AnchorProps) {
  const links = useMemo(() => flattenItems(items), [items]);
  const [activeHref, setActiveHref] = useState('');
  const activeRef = useRef('');
  const onActiveChangeRef = useRef(onActiveChange);
  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
  }, [onActiveChange]);
  const scheduleUpdateRef = useRef<(() => void) | undefined>(undefined);
  const scrollingToRef = useRef<{ container: HTMLElement | Window; href: string; cleanup: () => void } | null>(null);
  const clearScrollTracking = useCallback(() => {
    scrollingToRef.current?.cleanup();
    scrollingToRef.current = null;
  }, []);
  const restoreFocusTarget = useRef<(() => void) | undefined>(undefined);
  useEffect(
    () => () => {
      restoreFocusTarget.current?.();
      clearScrollTracking();
    },
    [clearScrollTracking]
  );
  const changeActive = useCallback((href: string) => {
    if (href === activeRef.current) return;
    activeRef.current = href;
    setActiveHref(href);
    onActiveChangeRef.current?.(href);
  }, []);

  useEffect(() => {
    const container = getContainer ? getContainer() : window;
    if (!container) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollingTo = scrollingToRef.current;
      if (scrollingTo) {
        if (
          scrollingTo.container === container &&
          links.some((item) => item.href === scrollingTo.href) &&
          getTarget(scrollingTo.href, container)
        )
          return;
        clearScrollTracking();
      }
      const position = getScrollPosition(container);
      const targets = links.flatMap((item) => {
        const target = getTarget(item.href, container);
        return target ? [{ href: item.href, top: target.getBoundingClientRect().top }] : [];
      });
      targets.sort((a, b) => a.top - b.top);
      let current = targets[0]?.href ?? '';
      for (const target of targets) {
        if (target.top <= position.top + targetOffset + 1) current = target.href;
      }
      if (position.scrollTop > 0 && position.scrollTop + position.height >= position.scrollHeight - 1) {
        current = targets.at(-1)?.href ?? '';
      }
      changeActive(current);
    };
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    scheduleUpdateRef.current = scheduleUpdate;
    const root = container instanceof HTMLElement ? container : document.body;
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    const observedTargets = new Set<HTMLElement>();
    const observeTargets = () => {
      const targets = new Set([root]);
      for (const item of links) {
        const target = getTarget(item.href, container);
        if (target) targets.add(target);
      }
      // Reobserving unchanged elements emits another initial resize event.
      // Floating popups mutate styles in response, creating a layout loop.
      for (const target of observedTargets) {
        if (!targets.has(target)) {
          resizeObserver.unobserve(target);
          observedTargets.delete(target);
        }
      }
      for (const target of targets) {
        if (!observedTargets.has(target)) {
          resizeObserver.observe(target);
          observedTargets.add(target);
        }
      }
    };
    const mutationObserver = new MutationObserver(() => {
      observeTargets();
      scheduleUpdate();
    });
    observeTargets();
    mutationObserver.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['id', 'hidden', 'class', 'style'],
    });
    container.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    scheduleUpdate();
    return () => {
      scheduleUpdateRef.current = undefined;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      container.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [links, getContainer, targetOffset, changeActive, clearScrollTracking]);

  const navigate = (event: MouseEvent<HTMLAnchorElement>, item: AnchorItem) => {
    onNavigate?.(event, item);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (!item.href.startsWith('#')) return;
    event.preventDefault();
    const container = getContainer ? getContainer() : window;
    if (!container) return;
    const target = getTarget(item.href, container);
    if (!target) return;
    const position = getScrollPosition(container);
    const top = target.getBoundingClientRect().top - position.top + position.scrollTop - targetOffset;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : scrollBehavior;
    clearScrollTracking();
    const destination = Math.max(0, Math.min(top, position.scrollHeight - position.height));
    if (behavior !== 'instant' && Math.abs(destination - position.scrollTop) > 1) {
      scrollingToRef.current = {
        container,
        href: item.href,
        cleanup: trackScroll(container, () => {
          scrollingToRef.current = null;
          scheduleUpdateRef.current?.();
        }),
      };
    }
    restoreFocusTarget.current?.();
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
      const restore = () => {
        if (target.getAttribute('tabindex') === '-1') target.removeAttribute('tabindex');
        target.removeEventListener('blur', restore);
        restoreFocusTarget.current = undefined;
      };
      restoreFocusTarget.current = restore;
      target.addEventListener('blur', restore, { once: true });
    }
    target.focus({ preventScroll: true });
    container.scrollTo({ top, behavior });
    changeActive(item.href);
    scheduleUpdateRef.current?.();
    if (updateHash && window.location.hash !== item.href) {
      window.history.pushState(window.history.state, '', item.href);
    }
  };

  const renderItems = (entries: readonly AnchorItem[], depth = 0) => (
    <ul className="m-0 list-none p-0" data-slot="anchor-list">
      {entries.map((item) => (
        <li key={item.href}>
          <a
            href={item.href}
            aria-current={activeHref === item.href ? 'location' : undefined}
            data-active={activeHref === item.href ? '' : undefined}
            data-slot="anchor-link"
            className={cn(
              'block rounded-sm pr-3 text-sm leading-[1.8] break-words text-muted-foreground no-underline outline-none hover:text-primary-text focus-visible:ring-2 focus-visible:ring-ring/40 data-active:font-semibold data-active:text-primary-text',
              depth === 0 ? 'py-1' : 'py-0.5'
            )}
            style={{ paddingLeft: 16 + depth * 16 }}
            onClick={(event) => navigate(event, item)}
          >
            {item.title}
          </a>
          {item.children?.length ? renderItems(item.children, depth + 1) : null}
        </li>
      ))}
    </ul>
  );

  return (
    <nav
      className={cn('relative min-w-0', sticky && 'sticky self-start', className)}
      style={{ ...(sticky ? { top: offsetTop } : {}), ...style }}
      {...props}
      data-slot="anchor"
    >
      {renderItems(items)}
    </nav>
  );
}

export { Anchor };
