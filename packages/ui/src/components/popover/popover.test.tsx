import { Popover, PopoverArrow, PopoverContent, PopoverTrigger } from './popover';
import { DirectionProvider } from '@base-ui/react/direction-provider';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

describe('Popover', () => {
  it('opens on click and closes on outside click', async () => {
    const screen = await render(
      <div>
        <Popover>
          <PopoverTrigger>Open settings</PopoverTrigger>
          <PopoverContent>Settings panel</PopoverContent>
        </Popover>
        <button type="button">Outside</button>
      </div>
    );
    const trigger = screen.getByRole('button', { name: 'Open settings' });
    await expect.element(page.getByText('Settings panel')).not.toBeInTheDocument();
    await userEvent.click(trigger);
    await expect.element(page.getByText('Settings panel')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
    await expect.element(page.getByText('Settings panel')).not.toBeInTheDocument();
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    const screen = await render(
      <Popover>
        <PopoverTrigger>Open settings</PopoverTrigger>
        <PopoverContent>Settings panel</PopoverContent>
      </Popover>
    );
    const trigger = screen.getByRole('button', { name: 'Open settings' });
    await userEvent.click(trigger);
    await expect.element(page.getByText('Settings panel')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByText('Settings panel')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });

  it('opens on the requested side and defaults to bottom', async () => {
    const screen = await render(
      <Popover>
        <PopoverTrigger>Open settings</PopoverTrigger>
        <PopoverContent>Settings panel</PopoverContent>
      </Popover>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open settings' }));
    await expect.element(page.getByText('Settings panel')).toHaveAttribute('data-side', 'bottom');
  });

  it('reflects a custom side as a data attribute', async () => {
    const screen = await render(
      <div style={{ margin: '20px 400px' }}>
        <Popover>
          <PopoverTrigger>Open settings</PopoverTrigger>
          <PopoverContent side="left">Settings panel</PopoverContent>
        </Popover>
      </div>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open settings' }));
    await expect.element(page.getByText('Settings panel')).toHaveAttribute('data-side', 'left');
  });

  it.each([
    ['ltr', 'inline-start', 'right'],
    ['ltr', 'inline-end', 'left'],
    ['rtl', 'inline-start', 'left'],
    ['rtl', 'inline-end', 'right'],
  ] as const)('places a %s %s arrow on the content %s edge', async (direction, side, edge) => {
    const originalDirection = document.documentElement.dir;
    document.documentElement.dir = direction;
    try {
      const screen = await render(
        <DirectionProvider direction={direction}>
          <div style={{ position: 'fixed', top: 200, left: '50%', transform: 'translateX(-50%)' }}>
            <Popover>
              <PopoverTrigger>Open</PopoverTrigger>
              <PopoverContent side={side} sideOffset={12} style={{ width: 80 }}>
                Logical panel
                <PopoverArrow data-testid="logical-arrow" />
              </PopoverContent>
            </Popover>
          </div>
        </DirectionProvider>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Open' }));
      const arrow = page.getByTestId('logical-arrow');
      await expect.element(arrow).toHaveAttribute('data-side', side);
      await expect
        .poll(() => {
          const contentBounds = page.getByText('Logical panel').element().getBoundingClientRect();
          const arrowBounds = arrow.element().getBoundingClientRect();
          return Math.abs(arrowBounds.x + arrowBounds.width / 2 - contentBounds[edge]);
        })
        .toBeLessThan(2);
    } finally {
      document.documentElement.dir = originalDirection;
    }
  });

  it('keeps the arrow aligned to a trigger near the viewport edge', async () => {
    const screen = await render(
      <div style={{ position: 'fixed', top: 100, right: 12 }}>
        <Popover>
          <PopoverTrigger>Edge anchor</PopoverTrigger>
          <PopoverContent side="bottom" align="center" sideOffset={12} style={{ width: 320 }}>
            Settings panel
            <PopoverArrow data-testid="arrow" />
          </PopoverContent>
        </Popover>
      </div>
    );
    const trigger = screen.getByRole('button', { name: 'Edge anchor' });
    await userEvent.click(trigger);
    const arrow = page.getByTestId('arrow');
    await expect.element(arrow).toBeVisible();
    await expect.element(arrow).toHaveAttribute('data-side', 'bottom');
    await expect
      .poll(() => {
        const anchorBounds = trigger.element().getBoundingClientRect();
        const arrowBounds = arrow.element().getBoundingClientRect();
        return Math.abs(anchorBounds.x + anchorBounds.width / 2 - arrowBounds.x - arrowBounds.width / 2);
      })
      .toBeLessThan(2);
  });
});
