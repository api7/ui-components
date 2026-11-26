import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip';
import { Trash2 } from 'lucide-react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

describe('Tooltip', () => {
  it.each([
    {
      name: 'keeps defaults when positioner values are undefined',
      contentProps: {},
      positionerProps: { side: undefined, sideOffset: undefined, align: undefined },
      expected: { side: 'top', sideOffset: 6, align: 'center' },
    },
    {
      name: 'keeps top-level positioning when positioner values are undefined',
      contentProps: { side: 'bottom', sideOffset: 12, align: 'start' },
      positionerProps: { side: undefined, sideOffset: undefined, align: undefined },
      expected: { side: 'bottom', sideOffset: 12, align: 'start' },
    },
    {
      name: 'uses explicit positioner values including a zero offset',
      contentProps: { side: 'top', sideOffset: 12, align: 'start' },
      positionerProps: { side: 'bottom', sideOffset: 0, align: 'end' },
      expected: { side: 'bottom', sideOffset: 0, align: 'end' },
    },
  ] as const)('$name', async ({ contentProps, positionerProps, expected }) => {
    await render(
      <div style={{ margin: 200 }}>
        <Tooltip open>
          <TooltipTrigger style={{ width: 160, height: 40 }}>Positioning anchor</TooltipTrigger>
          <TooltipContent {...contentProps} positionerProps={positionerProps} style={{ width: 128 }}>
            Positioned tooltip
          </TooltipContent>
        </Tooltip>
      </div>
    );
    const trigger = page.getByRole('button', { name: 'Positioning anchor' });
    const tooltip = page.getByText('Positioned tooltip');
    await expect.element(tooltip).toBeVisible();
    await expect.element(tooltip).toHaveAttribute('data-side', expected.side);
    await expect
      .poll(() => {
        const anchor = trigger.element().getBoundingClientRect();
        const popup = tooltip.element().getBoundingClientRect();
        return Math.round(expected.side === 'top' ? anchor.top - popup.bottom : popup.top - anchor.bottom);
      })
      .toBe(expected.sideOffset);
    await expect
      .poll(() => {
        const anchor = trigger.element().getBoundingClientRect();
        const popup = tooltip.element().getBoundingClientRect();
        if (expected.align === 'start') return Math.round(popup.left - anchor.left);
        if (expected.align === 'end') return Math.round(popup.right - anchor.right);
        return Math.round(popup.left + popup.width / 2 - (anchor.left + anchor.width / 2));
      })
      .toBe(0);
  });

  it('forwards positioner props to place the tooltip above an overlapping surface', async () => {
    const ref = createRef<HTMLDivElement>();
    await render(
      <div style={{ position: 'fixed', inset: 0, zIndex: 1010, padding: 100 }}>
        <Tooltip open>
          <TooltipTrigger>Close notification</TooltipTrigger>
          <TooltipContent
            positionerProps={{ ref, side: 'bottom', style: { zIndex: 1020 }, className: 'custom-positioner' }}
          >
            Dismiss notification
          </TooltipContent>
        </Tooltip>
      </div>
    );
    const tooltip = page.getByText('Dismiss notification');
    await expect.element(tooltip).toBeVisible();
    await expect.element(tooltip).toHaveAttribute('data-side', 'bottom');
    expect(ref.current).toHaveClass('custom-positioner');
    await expect
      .poll(() => {
        const bounds = tooltip.element().getBoundingClientRect();
        return tooltip
          .element()
          .contains(document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2));
      })
      .toBe(true);
  });

  it('shows the popup on hover and hides it again on pointer leave', async () => {
    const screen = await render(
      <Tooltip>
        <TooltipTrigger>Delete</TooltipTrigger>
        <TooltipContent>Remove this item</TooltipContent>
      </Tooltip>
    );
    const trigger = screen.getByRole('button', { name: 'Delete' });
    await expect.element(page.getByText('Remove this item')).not.toBeInTheDocument();
    await userEvent.hover(trigger);
    await expect.element(page.getByText('Remove this item')).toBeVisible();
    await userEvent.unhover(trigger);
    await expect.element(page.getByText('Remove this item')).not.toBeInTheDocument();
  });

  it('shows the popup when the trigger is focused', async () => {
    const screen = await render(
      <Tooltip>
        <TooltipTrigger>Bold</TooltipTrigger>
        <TooltipContent>Make text bold</TooltipContent>
      </Tooltip>
    );
    const trigger = screen.getByRole('button', { name: 'Bold' });
    await expect.element(page.getByText('Make text bold')).not.toBeInTheDocument();
    trigger.element().focus();
    await expect.element(page.getByText('Make text bold')).toBeVisible();
  });

  it('closes on Escape', async () => {
    const screen = await render(
      <Tooltip>
        <TooltipTrigger>Bold</TooltipTrigger>
        <TooltipContent>Make text bold</TooltipContent>
      </Tooltip>
    );
    const trigger = screen.getByRole('button', { name: 'Bold' });
    trigger.element().focus();
    await expect.element(page.getByText('Make text bold')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByText('Make text bold')).not.toBeInTheDocument();
  });

  it('opens on the requested side and defaults to top', async () => {
    const screen = await render(
      <div style={{ margin: 200 }}>
        <Tooltip open>
          <TooltipTrigger>Bold</TooltipTrigger>
          <TooltipContent>Make text bold</TooltipContent>
        </Tooltip>
      </div>
    );
    void screen;
    await expect.element(page.getByText('Make text bold')).toHaveAttribute('data-side', 'top');
  });

  it('reflects a custom side as a data attribute', async () => {
    const screen = await render(
      <div style={{ margin: 200 }}>
        <Tooltip open>
          <TooltipTrigger>Bold</TooltipTrigger>
          <TooltipContent side="right">Make text bold</TooltipContent>
        </Tooltip>
      </div>
    );
    void screen;
    await expect.element(page.getByText('Make text bold')).toHaveAttribute('data-side', 'right');
  });

  it("uses the trigger's aria-label as the accessible name for an icon-only trigger", async () => {
    const screen = await render(
      <Tooltip>
        <TooltipTrigger aria-label="Delete">
          <Trash2 aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Delete this item</TooltipContent>
      </Tooltip>
    );
    const trigger = screen.getByRole('button', { name: 'Delete' });
    await userEvent.hover(trigger);
    await expect.element(page.getByText('Delete this item')).toBeVisible();
  });

  it('opens after the library default delay of about 300ms when there is no provider', async () => {
    const screen = await render(
      <Tooltip>
        <TooltipTrigger>Hover me</TooltipTrigger>
        <TooltipContent>Tooltip text</TooltipContent>
      </Tooltip>
    );
    const trigger = screen.getByRole('button', { name: 'Hover me' });
    await userEvent.hover(trigger);
    // Well before the 300ms default: still closed.
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect.element(page.getByText('Tooltip text')).not.toBeInTheDocument();
    // Comfortably past 300ms but well short of Base UI's native 600ms default.
    await expect.element(page.getByText('Tooltip text'), { timeout: 500 }).toBeVisible();
  });

  it('waits for the delay configured on TooltipProvider', async () => {
    const screen = await render(
      <TooltipProvider delay={1000}>
        <Tooltip>
          <TooltipTrigger>Hover me</TooltipTrigger>
          <TooltipContent>Tooltip text</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
    const trigger = screen.getByRole('button', { name: 'Hover me' });
    await userEvent.hover(trigger);
    // Well before the provider's 1000ms delay: still closed.
    await new Promise((resolve) => setTimeout(resolve, 400));
    await expect.element(page.getByText('Tooltip text')).not.toBeInTheDocument();
    await expect.element(page.getByText('Tooltip text'), { timeout: 900 }).toBeVisible();
  });

  it("lets an explicit trigger delay override the provider's delay", async () => {
    const screen = await render(
      <TooltipProvider delay={1000}>
        <Tooltip>
          <TooltipTrigger delay={50}>Hover me</TooltipTrigger>
          <TooltipContent>Tooltip text</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
    const trigger = screen.getByRole('button', { name: 'Hover me' });
    await userEvent.hover(trigger);
    // The 1000ms provider delay would still be closed at this point; a 50ms trigger delay
    // opens well within the poll window below.
    await expect.element(page.getByText('Tooltip text'), { timeout: 400 }).toBeVisible();
  });
});
