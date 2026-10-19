import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

function ThreeTabs(props: { onValueChange?: (value: unknown) => void; defaultValue?: string }) {
  return (
    <Tabs defaultValue={props.defaultValue ?? 'one'} onValueChange={props.onValueChange}>
      <TabsList>
        <TabsTrigger value="one">One</TabsTrigger>
        <TabsTrigger value="two">Two</TabsTrigger>
        <TabsTrigger value="three" disabled>
          Three
        </TabsTrigger>
      </TabsList>
      <TabsContent value="one">Panel one</TabsContent>
      <TabsContent value="two">Panel two</TabsContent>
      <TabsContent value="three">Panel three</TabsContent>
    </Tabs>
  );
}

describe('Tabs line', () => {
  it('draws the line on the selected tab only, 2px high on the bottom of the list and 10px wider than the text on each side', async () => {
    const screen = await render(<ThreeTabs />);
    const list = screen.getByRole('tablist').element() as HTMLElement;
    const one = screen.getByRole('tab', { name: 'One' }).element() as HTMLElement;
    const two = screen.getByRole('tab', { name: 'Two' }).element() as HTMLElement;
    // A border is outside the box the line is placed in, so the line would stop above it.
    expect(getComputedStyle(list).borderBottomWidth).toBe('0px');
    expect(getComputedStyle(one, '::after').display).toBe('block');
    expect(getComputedStyle(one, '::after').height).toBe('2px');
    expect(getComputedStyle(two, '::after').display).toBe('none');
    expect(Math.abs(one.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0.5);
    expect(parseFloat(getComputedStyle(one, '::after').width)).toBeCloseTo(one.getBoundingClientRect().width + 20, 0);
  });

  it('moves the line to the tab that is picked', async () => {
    const screen = await render(<ThreeTabs />);
    await userEvent.click(screen.getByRole('tab', { name: 'Two' }));
    expect(getComputedStyle(screen.getByRole('tab', { name: 'Two' }).element() as HTMLElement, '::after').display).toBe(
      'block'
    );
    expect(getComputedStyle(screen.getByRole('tab', { name: 'One' }).element() as HTMLElement, '::after').display).toBe(
      'none'
    );
  });
});

describe('Tabs', () => {
  it('switches the active tab and panel on click, and calls onValueChange', async () => {
    const onValueChange = vi.fn();
    const screen = await render(<ThreeTabs onValueChange={onValueChange} />);

    const tabOne = screen.getByRole('tab', { name: 'One' });
    const tabTwo = screen.getByRole('tab', { name: 'Two' });
    await expect.element(tabOne).toHaveAttribute('aria-selected', 'true');
    await expect.element(screen.getByText('Panel one')).toBeVisible();

    await userEvent.click(tabTwo);
    await expect.element(tabTwo).toHaveAttribute('aria-selected', 'true');
    await expect.element(tabOne).toHaveAttribute('aria-selected', 'false');
    await expect.element(screen.getByText('Panel two')).toBeVisible();
    expect(onValueChange).toHaveBeenCalledWith('two', expect.anything());
  });

  it('moves focus between tabs with ArrowRight and ArrowLeft', async () => {
    const screen = await render(<ThreeTabs />);
    const tabOne = screen.getByRole('tab', { name: 'One' });
    const tabTwo = screen.getByRole('tab', { name: 'Two' });

    await userEvent.click(tabOne);
    tabOne.element().focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.element(tabTwo).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    await expect.element(tabOne).toHaveFocus();
  });

  it('does not activate a disabled tab', async () => {
    const onValueChange = vi.fn();
    const screen = await render(<ThreeTabs onValueChange={onValueChange} />);
    const tabThree = screen.getByRole('tab', { name: 'Three' });

    await expect.element(tabThree).toHaveAttribute('data-disabled', '');
    await tabThree.click({ force: true });
    expect(onValueChange).not.toHaveBeenCalled();
    await expect.element(screen.getByText('Panel one')).toBeVisible();
  });

  it('places the panel beside the tab list when vertical, and below it when horizontal', async () => {
    const vertical = await render(
      <Tabs defaultValue="one" orientation="vertical">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
        </TabsList>
        <TabsContent value="one">Panel one</TabsContent>
      </Tabs>
    );
    const list = vertical.getByRole('tablist').element().getBoundingClientRect();
    const panel = vertical.getByRole('tabpanel').element().getBoundingClientRect();
    expect(panel.left).toBeGreaterThanOrEqual(list.right);
    expect(panel.top).toBeLessThan(list.bottom);
    await vertical.unmount();

    const horizontal = await render(<ThreeTabs />);
    const hList = horizontal.getByRole('tablist').element().getBoundingClientRect();
    const hPanel = horizontal.getByRole('tabpanel').element().getBoundingClientRect();
    expect(hPanel.top).toBeGreaterThanOrEqual(hList.bottom);
  });
});
