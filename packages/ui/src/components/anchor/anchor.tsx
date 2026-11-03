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
  items: readonly AnchorItem[];
  /** The scrolling element. Defaults to the window. */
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
  const restoreFocusTarget = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => restoreFocusTarget.current?.(), []);
  const changeActive = useCallback(
    (href: string) => {
      if (href === activeRef.current) return;
      activeRef.current = href;
      setActiveHref(href);
      onActiveChange?.(href);
    },
    [onActiveChange]
  );

  useEffect(() => {
    const container = getContainer ? getContainer() : window;
    if (!container) return;
    let frame = 0;
    const update = () => {
      frame = 0;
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
    const root = container instanceof HTMLElement ? container : document.body;
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    const observeTargets = () => {
      resizeObserver.disconnect();
      resizeObserver.observe(root);
      for (const item of links) {
        const target = getTarget(item.href, container);
        if (target) resizeObserver.observe(target);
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
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      container.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [links, getContainer, targetOffset, changeActive]);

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
            className="relative block rounded-sm py-1.5 pr-3 text-sm break-words text-muted-foreground no-underline outline-none hover:text-primary-text focus-visible:ring-2 focus-visible:ring-ring/40 data-active:text-primary-text data-active:before:absolute data-active:before:inset-y-1.5 data-active:before:left-0 data-active:before:w-0.5 data-active:before:bg-primary-text"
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
      className={cn('relative min-w-0 border-l border-border', sticky && 'sticky self-start', className)}
      style={{ ...(sticky ? { top: offsetTop } : {}), ...style }}
      {...props}
      data-slot="anchor"
    >
      {renderItems(items)}
    </nav>
  );
}

export { Anchor };
