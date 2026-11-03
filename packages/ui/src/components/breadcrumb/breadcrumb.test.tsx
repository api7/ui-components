import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './breadcrumb';
import { ConfigProvider } from '@/config/config-provider';
import { resolveRef, themes } from '@/tokens/semantic';
import { wcagContrast } from 'culori';
import { type ComponentProps, createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

afterEach(() => document.documentElement.removeAttribute('data-theme'));

function Trail({ current = 'Payment API', onClick }: { current?: string; onClick?: ComponentProps<'a'>['onClick'] }) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#gateway" onClick={onClick}>
            Gateway
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#services" onClick={onClick}>
            Services
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>{current}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

describe('Breadcrumb', () => {
  it('exposes a named navigation region, an ordered list and a noninteractive current page', async () => {
    const screen = await render(<Trail />);
    await expect.element(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    expect(screen.getByRole('list').element().tagName).toBe('OL');
    expect(screen.getByRole('listitem').all()).toHaveLength(3);
    await expect.element(screen.getByRole('link', { name: 'Services' })).toHaveAttribute('href', '#services');
    const current = screen.getByText('Payment API');
    await expect.element(current).toHaveAttribute('aria-current', 'page');
    expect(current.element().tagName).toBe('SPAN');
    expect(screen.getByRole('link').all()).toHaveLength(2);
    const separators = screen.container.querySelectorAll('[data-slot="breadcrumb-separator"]');
    expect(separators[0].querySelector('svg')).not.toBeNull();
    expect(separators[1]).toHaveTextContent('/');
    for (const separator of separators) expect(separator).toHaveAttribute('aria-hidden', 'true');
  });

  it('localizes the navigation label and allows message and native label overrides', async () => {
    const screen = await render(
      <>
        <ConfigProvider locale="zh-CN">
          <Breadcrumb />
        </ConfigProvider>
        <ConfigProvider messages={{ breadcrumb: { label: 'Location' } }}>
          <Breadcrumb />
          <Breadcrumb aria-label="Service path" />
          <span id="trail-label">Gateway path</span>
          <Breadcrumb aria-labelledby="trail-label" />
        </ConfigProvider>
      </>
    );
    for (const name of ['面包屑导航', 'Location', 'Service path', 'Gateway path']) {
      await expect.element(screen.getByRole('navigation', { name })).toBeInTheDocument();
    }
  });

  it('tabs through links, shows keyboard focus and skips the current page', async () => {
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    const screen = await render(
      <div>
        <Trail onClick={onClick} />
        <button type="button">After trail</button>
      </div>
    );
    await userEvent.tab();
    await expect.element(screen.getByRole('link', { name: 'Gateway' })).toHaveFocus();
    const focused = screen.getByRole('link', { name: 'Gateway' }).element();
    expect(getComputedStyle(focused).boxShadow).not.toBe('none');
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
    await userEvent.tab();
    await expect.element(screen.getByRole('link', { name: 'Services' })).toHaveFocus();
    await userEvent.tab();
    await expect.element(screen.getByRole('button', { name: 'After trail' })).toHaveFocus();
  });

  it('composes router link props, handlers, styles and refs without nesting anchors', async () => {
    function RouterLink({ to, children, ...props }: ComponentProps<'a'> & { to: string }) {
      return (
        <a {...props} href={to}>
          {children}
        </a>
      );
    }
    const routerClick = vi.fn();
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    const routerRef = createRef<HTMLAnchorElement>();
    const ref = createRef<HTMLAnchorElement>();
    const screen = await render(
      <BreadcrumbLink
        render={<RouterLink to="#services" ref={routerRef} onClick={routerClick} className="router-link" />}
        ref={ref}
        className="font-medium"
        onClick={onClick}
      >
        Services
      </BreadcrumbLink>
    );
    const link = screen.getByRole('link', { name: 'Services' });
    await expect.element(link).toHaveAttribute('href', '#services');
    await expect.element(link).toHaveClass('router-link', 'font-medium');
    expect(screen.container.querySelectorAll('a')).toHaveLength(1);
    expect(ref.current).toBe(link.element());
    expect(routerRef.current).toBe(link.element());
    await link.click();
    expect(routerClick).toHaveBeenCalledOnce();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('wraps long names within a narrow container', async () => {
    const screen = await render(
      <div style={{ width: 220 }}>
        <Trail current={'paymentapi'.repeat(12)} />
      </div>
    );
    const nav = screen.getByRole('navigation').element();
    expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
    expect(screen.getByText('paymentapi'.repeat(12)).element().getBoundingClientRect().height).toBeGreaterThan(20);
  });

  it.each(['light', 'dark'] as const)('keeps links and the current page readable in the %s theme', async (theme) => {
    document.documentElement.dataset.theme = theme;
    const screen = await render(<Trail />);
    const link = getComputedStyle(screen.getByRole('link', { name: 'Gateway' }).element());
    const current = getComputedStyle(screen.getByText('Payment API').element());
    const background = resolveRef(themes[theme].background);
    expect(wcagContrast(link.color, background)).toBeGreaterThanOrEqual(4.5);
    expect(wcagContrast(current.color, background)).toBeGreaterThanOrEqual(4.5);
    expect(current.color).not.toBe(link.color);
    expect(link.fontSize).toBe('14px');
    expect(getComputedStyle(screen.getByRole('list').element()).gap).toBe('8px');
  });
});
