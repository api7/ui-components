import { Sidebar, SidebarGroup, SidebarItem } from './sidebar';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

function CustomLink({ className, children, ...props }: ComponentProps<'a'>) {
  return (
    <a data-custom-link="true" className={className} {...props}>
      {children}
    </a>
  );
}

describe('Sidebar', () => {
  it('names the nav landmark from aria-label', async () => {
    const screen = await render(
      <Sidebar aria-label="Main navigation">
        <SidebarItem href="/routes">Routes</SidebarItem>
      </Sidebar>
    );
    await expect.element(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
  });

  it('marks the active item with aria-current, the sidebar-accent background, and a left indicator', async () => {
    const screen = await render(
      <Sidebar aria-label="Main navigation">
        <SidebarItem href="/routes" active>
          Routes
        </SidebarItem>
      </Sidebar>
    );
    const item = screen.getByRole('link', { name: 'Routes' });
    await expect.element(item).toHaveAttribute('aria-current', 'page');
    expect(getComputedStyle(item.element() as HTMLElement).backgroundColor).toBe('rgb(240, 240, 240)');
    const indicator = screen.container.querySelector('[data-slot="sidebar-item-indicator"]');
    expect(indicator).not.toBeNull();
    expect(getComputedStyle(indicator as HTMLElement).backgroundColor).toBe('rgb(248, 64, 55)');
  });

  it('shows the sidebar-accent background on hover', async () => {
    const screen = await render(
      <Sidebar aria-label="Main navigation">
        <SidebarItem href="/routes">Routes</SidebarItem>
      </Sidebar>
    );
    const item = screen.getByRole('link', { name: 'Routes' });
    await userEvent.hover(item);
    await expect.poll(() => getComputedStyle(item.element() as HTMLElement).backgroundColor).toBe('rgb(240, 240, 240)');
  });

  it('blocks the click while staying focusable, and shows the disabledReason tooltip on hover and keyboard focus', async () => {
    const onClick = vi.fn();
    const screen = await render(
      <>
        <button type="button">Before</button>
        <Sidebar aria-label="Main navigation">
          <SidebarItem href="/routes" disabled disabledReason="No access" onClick={onClick}>
            Routes
          </SidebarItem>
        </Sidebar>
      </>
    );
    const label = screen.getByText('Routes');
    const item = label.element().closest('a') as HTMLAnchorElement;
    expect(item.getAttribute('aria-disabled')).toBe('true');
    expect(item.tabIndex).toBe(0);

    // The reason is also rendered as a hidden description, so look for the tooltip popup itself.
    const tooltipText = () => document.querySelector('[data-slot="tooltip-content"]')?.textContent ?? null;
    await expect.poll(tooltipText).toBeNull();
    await userEvent.hover(label);
    await expect.poll(tooltipText).toContain('No access');
    await userEvent.unhover(label);
    await expect.poll(tooltipText).toBeNull();

    // Clicking a trigger suppresses its tooltip until the pointer leaves, so the click check comes
    // after the hover check.
    await userEvent.click(label);
    expect(onClick).not.toHaveBeenCalled();
    await userEvent.unhover(label);

    // The click focused the item; move focus to the button before it and reach the item with the
    // keyboard. Firefox starts Tab from the clicked element even after a blur, so a blur alone does
    // not bring the item back.
    (screen.getByText('Before').element() as HTMLButtonElement).focus();
    await userEvent.tab();
    await expect.element(item).toHaveFocus();
    await expect.poll(tooltipText).toContain('No access');
  });

  it("keeps the render element's own className and onClick alongside the item's", async () => {
    const onLinkClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    const onItemClick = vi.fn();
    const screen = await render(
      <Sidebar aria-label="Main navigation">
        <SidebarItem
          href="#routes"
          render={<CustomLink className="link-base" onClick={onLinkClick} />}
          onClick={onItemClick}
        >
          Routes
        </SidebarItem>
      </Sidebar>
    );
    const item = screen.getByRole('link', { name: 'Routes' });
    await expect.element(item).toHaveClass('link-base');
    await userEvent.click(item);
    expect(onLinkClick).toHaveBeenCalledTimes(1);
    expect(onItemClick).toHaveBeenCalledTimes(1);
  });

  it("keeps the render element's own href when the item has none", async () => {
    const screen = await render(
      <Sidebar aria-label="Main navigation">
        <SidebarItem render={<CustomLink href="/routes" />}>Routes</SidebarItem>
      </Sidebar>
    );
    await expect.element(screen.getByRole('link', { name: 'Routes' })).toHaveAttribute('href', '/routes');
  });

  it('describes a disabled item with its reason for assistive technology', async () => {
    const screen = await render(
      <Sidebar aria-label="Main navigation">
        <SidebarItem href="/routes" disabled disabledReason="No access">
          Routes
        </SidebarItem>
      </Sidebar>
    );
    await expect.element(screen.getByRole('link', { name: 'Routes' })).toHaveAccessibleDescription('No access');
  });

  it('keeps className, aria-current, and data-slot when rendered through a custom Link component', async () => {
    const screen = await render(
      <Sidebar aria-label="Main navigation">
        <SidebarItem href="/routes" active render={<CustomLink />} className="custom-class">
          Routes
        </SidebarItem>
      </Sidebar>
    );
    const item = screen.getByRole('link', { name: 'Routes' });
    await expect.element(item).toHaveAttribute('aria-current', 'page');
    await expect.element(item).toHaveAttribute('data-slot', 'sidebar-item');
    const el = item.element() as HTMLElement;
    expect(el.className).toContain('custom-class');
    expect(el.hasAttribute('data-custom-link')).toBe(true);
  });

  it('renders a group label and a separator before the group', async () => {
    const screen = await render(
      <Sidebar aria-label="Main navigation">
        <SidebarGroup label="Gateway" separator>
          <SidebarItem href="/routes">Routes</SidebarItem>
        </SidebarGroup>
      </Sidebar>
    );
    await expect.element(screen.getByText('Gateway')).toBeInTheDocument();
    const separator = screen.container.querySelector('[data-slot="sidebar-group-separator"]');
    expect(separator).not.toBeNull();
  });

  it('finds a disabled item by role="link" with aria-disabled, and sizes its icon svg to 20px', async () => {
    const screen = await render(
      <Sidebar aria-label="Main navigation">
        <SidebarItem href="/routes" disabled icon={<svg />}>
          Routes
        </SidebarItem>
      </Sidebar>
    );
    const item = screen.getByRole('link', { name: 'Routes' });
    await expect.element(item).toBeInTheDocument();
    await expect.element(item).toHaveAttribute('aria-disabled', 'true');
    const icon = screen.container.querySelector('[data-slot="sidebar-item-icon"] svg') as SVGElement;
    expect(icon).not.toBeNull();
    expect(icon.getBoundingClientRect().width).toBeCloseTo(20, 0);
  });
});
