import { Collapsible, CollapsibleContent, CollapsibleTrigger, type CollapsibleProps } from './collapsible';
import { Button } from '@/components/button/button';
import { Input } from '@/components/input/input';
import { wcagContrast } from 'culori';
import { createRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

afterEach(() => document.documentElement.removeAttribute('data-theme'));

function Example(props: CollapsibleProps) {
  return (
    <Collapsible {...props}>
      <CollapsibleTrigger>Details</CollapsibleTrigger>
      <CollapsibleContent>Additional details</CollapsibleContent>
    </Collapsible>
  );
}

describe('Collapsible', () => {
  it('links the trigger to its panel and reopens after repeated animated closes', async () => {
    const onOpenChange = vi.fn();
    const screen = await render(<Example onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole('button', { name: 'Details' });
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect.element(screen.getByText('Additional details')).not.toBeInTheDocument();

    for (let i = 0; i < 3; i++) {
      await trigger.click();
      const content = screen.getByText('Additional details');
      await expect.element(content).toBeVisible();
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
      const icon = trigger.element().querySelector('svg')!;
      await expect.poll(() => parseFloat(getComputedStyle(icon).rotate)).toBeCloseTo(180);
      expect(trigger.element().getAttribute('aria-controls')).toBe(content.element().id);
      await trigger.click();
      await expect.element(content).not.toBeInTheDocument();
    }
    expect(onOpenChange).toHaveBeenCalledTimes(6);
    expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything());
  });

  it('activates with Enter and Space without submitting a surrounding form', async () => {
    const onSubmit = vi.fn((event) => event.preventDefault());
    const screen = await render(
      <form onSubmit={onSubmit}>
        <Example />
      </form>
    );
    const trigger = screen.getByRole('button', { name: 'Details' });
    await userEvent.tab();
    await expect.element(trigger).toHaveFocus();
    expect(getComputedStyle(trigger.element()).boxShadow).not.toBe('none');
    await userEvent.keyboard('{Enter}');
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard(' ');
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('leaves controlled state with the caller and supports external updates without a trigger', async () => {
    const onOpenChange = vi.fn();
    const screen = await render(<Example open={false} onOpenChange={onOpenChange} />);
    await screen.getByRole('button', { name: 'Details' }).click();
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    await expect.element(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');

    await screen.rerender(
      <Collapsible open>
        <CollapsibleContent>External content</CollapsibleContent>
      </Collapsible>
    );
    await expect.element(screen.getByText('External content')).toBeVisible();
    await screen.rerender(
      <Collapsible open={false}>
        <CollapsibleContent>External content</CollapsibleContent>
      </Collapsible>
    );
    await expect.element(screen.getByText('External content')).not.toBeInTheDocument();
  });

  it('allows an open request to be canceled', async () => {
    const screen = await render(<Example onOpenChange={(_, details) => details.cancel()} />);
    await screen.getByRole('button').click();
    await expect.element(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it.each(['root', 'trigger'])('does not toggle when the %s is disabled', async (disabledPart) => {
    const onOpenChange = vi.fn();
    const screen = await render(
      <Collapsible disabled={disabledPart === 'root'} onOpenChange={onOpenChange}>
        <CollapsibleTrigger disabled={disabledPart === 'trigger' ? true : undefined}>Details</CollapsibleTrigger>
        <CollapsibleContent>Additional details</CollapsibleContent>
      </Collapsible>
    );
    const trigger = screen.getByRole('button');
    await expect.element(trigger).toBeDisabled();
    expect(getComputedStyle(trigger.element()).cursor).toBe('not-allowed');
    await trigger.click({ force: true });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('keeps form values when requested and removes closed content from keyboard navigation', async () => {
    const screen = await render(
      <>
        <Collapsible>
          <CollapsibleTrigger>Details</CollapsibleTrigger>
          <CollapsibleContent keepMounted>
            <Input aria-label="Note" />
          </CollapsibleContent>
        </Collapsible>
        <Button>Continue</Button>
      </>
    );
    const trigger = screen.getByRole('button', { name: 'Details' });
    const input = screen.container.querySelector('input')!;
    expect(input).toBeInTheDocument();
    expect(input).not.toBeVisible();
    await trigger.click();
    await screen.getByRole('textbox', { name: 'Note' }).fill('Unfinished draft');
    await trigger.click();
    await expect.element(input).not.toBeVisible();
    await userEvent.tab();
    await expect.element(screen.getByRole('button', { name: 'Continue' })).toHaveFocus();
    await trigger.click();
    await expect.element(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('Unfinished draft');
  });

  it('forwards refs and composes a trigger with Button', async () => {
    const rootRef = createRef<HTMLDivElement>();
    const triggerRef = createRef<HTMLButtonElement>();
    const contentRef = createRef<HTMLDivElement>();
    const onClick = vi.fn();
    const screen = await render(
      <Collapsible ref={rootRef} className="w-80">
        <CollapsibleTrigger ref={triggerRef} render={<Button variant="outline" onClick={onClick} />}>
          Details
        </CollapsibleTrigger>
        <CollapsibleContent ref={contentRef}>Additional details</CollapsibleContent>
      </Collapsible>
    );
    await screen.getByRole('button', { name: 'Details' }).click();
    expect(onClick).toHaveBeenCalledOnce();
    expect(rootRef.current).toHaveAttribute('data-slot', 'collapsible');
    expect(rootRef.current).toHaveClass('w-80');
    expect(triggerRef.current).toBe(screen.getByRole('button').element());
    expect(contentRef.current).toBe(screen.getByText('Additional details').element());
    expect(screen.container.querySelectorAll('button')).toHaveLength(1);
  });

  it('resizes to changing contents after opening', async () => {
    function GrowingContent() {
      const [expanded, setExpanded] = useState(false);
      return (
        <Collapsible defaultOpen>
          <CollapsibleTrigger>Details</CollapsibleTrigger>
          <CollapsibleContent>
            <button onClick={() => setExpanded(true)}>Load more</button>
            {expanded && <div style={{ height: 200 }}>More details</div>}
          </CollapsibleContent>
        </Collapsible>
      );
    }
    const screen = await render(<GrowingContent />);
    const panel = screen.container.querySelector<HTMLElement>('[data-slot="collapsible-content"]')!;
    const before = panel.getBoundingClientRect().height;
    await screen.getByRole('button', { name: 'Load more' }).click();
    await expect.poll(() => panel.getBoundingClientRect().height).toBeGreaterThan(before + 190);
  });

  it.each(['light', 'dark'] as const)(
    'wraps long titles within 280px and keeps readable colors in %s',
    async (theme) => {
      document.documentElement.dataset.theme = theme;
      const title = 'A long title with an unbroken identifier: ' + 'example'.repeat(15);
      const screen = await render(
        <Collapsible defaultOpen className="bg-background" style={{ width: 280 }}>
          <CollapsibleTrigger>{title}</CollapsibleTrigger>
          <CollapsibleContent>Detailed information.</CollapsibleContent>
        </Collapsible>
      );
      const trigger = screen.getByRole('button').element();
      const root = screen.container.querySelector('[data-slot="collapsible"]')!;
      expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
      expect(trigger.scrollWidth).toBeLessThanOrEqual(trigger.clientWidth);
      expect(trigger.getBoundingClientRect().height).toBeGreaterThan(40);
      expect(
        wcagContrast(getComputedStyle(trigger).color, getComputedStyle(root).backgroundColor)
      ).toBeGreaterThanOrEqual(4.5);
    }
  );
});
