import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  type AccordionProps,
} from './accordion';
import { Input } from '@/components/input/input';
import { wcagContrast } from 'culori';
import { createRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

afterEach(() => document.documentElement.removeAttribute('data-theme'));

function Example(props: AccordionProps) {
  return (
    <Accordion {...props}>
      {['General', 'Advanced', 'Unavailable'].map((value) => (
        <AccordionItem value={value} key={value} disabled={value === 'Unavailable'}>
          <AccordionHeader>
            <AccordionTrigger>{value}</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>{value} content</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

describe('Accordion', () => {
  it('labels regions from headings and opens one item at a time by default', async () => {
    const onValueChange = vi.fn();
    const screen = await render(<Example defaultValue={['General']} onValueChange={onValueChange} />);
    const general = screen.getByRole('button', { name: 'General' });
    const advanced = screen.getByRole('button', { name: 'Advanced' });
    await expect.element(screen.getByRole('heading', { name: 'General', level: 3 })).toBeVisible();
    const panel = screen.getByRole('region', { name: 'General' });
    expect(general.element().getAttribute('aria-controls')).toBe(panel.element().id);
    expect(panel.element().getAttribute('aria-labelledby')).toBe(general.element().id);
    await advanced.click();
    await expect.element(general).toHaveAttribute('aria-expanded', 'false');
    await expect.element(screen.getByText('General content')).not.toBeInTheDocument();
    await expect.element(screen.getByRole('region', { name: 'Advanced' })).toBeVisible();
    expect(onValueChange).toHaveBeenLastCalledWith(['Advanced'], expect.anything());
    await advanced.click();
    await expect.element(screen.getByText('Advanced content')).not.toBeInTheDocument();
    expect(onValueChange).toHaveBeenLastCalledWith([], expect.anything());
  });

  it('opens and closes multiple items independently', async () => {
    const screen = await render(<Example multiple defaultValue={['General']} />);
    await screen.getByRole('button', { name: 'Advanced', exact: true }).click();
    await expect.element(screen.getByRole('region', { name: 'General' })).toBeVisible();
    await expect.element(screen.getByRole('region', { name: 'Advanced' })).toBeVisible();
    await screen.getByRole('button', { name: 'General' }).click();
    await expect.element(screen.getByText('General content')).not.toBeInTheDocument();
    await expect.element(screen.getByRole('region', { name: 'Advanced' })).toBeVisible();
  });

  it('supports controlled values and external expansion', async () => {
    function Controlled() {
      const [value, setValue] = useState<string[]>(['General']);
      return (
        <>
          <button onClick={() => setValue(['Advanced'])}>Open advanced</button>
          <Example multiple value={value} onValueChange={setValue} />
        </>
      );
    }
    const screen = await render(<Controlled />);
    await screen.getByRole('button', { name: 'Open advanced' }).click();
    await expect.element(screen.getByRole('button', { name: 'General' })).toHaveAttribute('aria-expanded', 'false');
    await expect.element(screen.getByRole('region', { name: 'Advanced' })).toBeVisible();
    await screen.getByRole('button', { name: 'Advanced', exact: true }).click();
    await expect.element(screen.getByText('Advanced content')).not.toBeInTheDocument();
  });

  it('uses Tab, Enter and Space and skips disabled items without submitting a form', async () => {
    const onSubmit = vi.fn((event) => event.preventDefault());
    const screen = await render(
      <form onSubmit={onSubmit}>
        <Example />
        <button type="button">Continue</button>
      </form>
    );
    const general = screen.getByRole('button', { name: 'General' });
    await userEvent.tab();
    await expect.element(general).toHaveFocus();
    expect(getComputedStyle(general.element()).boxShadow).not.toBe('none');
    await userEvent.keyboard('{Enter}');
    await expect.element(general).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab();
    const advanced = screen.getByRole('button', { name: 'Advanced' });
    await expect.element(advanced).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect.element(advanced).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab();
    await expect.element(screen.getByRole('button', { name: 'Continue' })).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('does not open disabled items or a disabled root', async () => {
    const onValueChange = vi.fn();
    const screen = await render(<Example onValueChange={onValueChange} />);
    const unavailable = screen.getByRole('button', { name: 'Unavailable' });
    await expect.element(unavailable).toBeDisabled();
    await unavailable.click({ force: true });
    await screen.rerender(<Example disabled onValueChange={onValueChange} />);
    const general = screen.getByRole('button', { name: 'General' });
    await expect.element(general).toBeDisabled();
    await general.click({ force: true });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('preserves form values with keepMounted on the root and accepts a per-panel override', async () => {
    const screen = await render(
      <Accordion keepMounted defaultValue={['draft']}>
        <AccordionItem value="draft">
          <AccordionHeader>
            <AccordionTrigger>Draft</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>
            <Input aria-label="Title" />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="preview">
          <AccordionHeader>
            <AccordionTrigger>Preview</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent keepMounted={false}>Preview content</AccordionContent>
        </AccordionItem>
      </Accordion>
    );
    await screen.getByRole('textbox', { name: 'Title' }).fill('Work in progress');
    const input = screen.getByRole('textbox').element();
    await screen.getByRole('button', { name: 'Preview' }).click();
    await expect.element(input).not.toBeVisible();
    expect(input).toBeInTheDocument();
    await screen.getByRole('button', { name: 'Draft' }).click();
    await expect.element(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Work in progress');
    await expect.element(screen.getByText('Preview content')).not.toBeInTheDocument();
  });

  it('keeps header actions outside the trigger and forwards refs and heading composition', async () => {
    const triggerRef = createRef<HTMLButtonElement>();
    const contentRef = createRef<HTMLDivElement>();
    const onAction = vi.fn();
    const screen = await render(
      <Accordion>
        <AccordionItem value="section">
          <div className="flex items-center">
            <AccordionHeader render={(props) => <h2 {...props}>{props.children}</h2>} className="flex-1">
              <AccordionTrigger ref={triggerRef}>Section</AccordionTrigger>
            </AccordionHeader>
            <button onClick={onAction}>Remove</button>
          </div>
          <AccordionContent ref={contentRef} contentClassName="px-6">
            Section content
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );
    await screen.getByRole('button', { name: 'Remove' }).click();
    expect(onAction).toHaveBeenCalledOnce();
    await expect.element(screen.getByRole('button', { name: 'Section' })).toHaveAttribute('aria-expanded', 'false');
    await expect.element(screen.getByRole('heading', { level: 2 })).toBeVisible();
    await screen.getByRole('button', { name: 'Section' }).click();
    expect(triggerRef.current).toBe(screen.getByRole('button', { name: 'Section' }).element());
    expect(contentRef.current).toBe(screen.getByRole('region', { name: 'Section' }).element());
    expect(getComputedStyle(contentRef.current!.firstElementChild!).paddingLeft).toBe('24px');
  });

  it.each(['light', 'dark'] as const)(
    'wraps long titles within 280px and keeps readable colors in %s',
    async (theme) => {
      document.documentElement.dataset.theme = theme;
      const title = 'A long title with an unbroken identifier: ' + 'example'.repeat(15);
      const screen = await render(
        <Accordion defaultValue={['long']} style={{ width: 280 }}>
          <AccordionItem value="long">
            <AccordionHeader>
              <AccordionTrigger>{title}</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>Detailed information.</AccordionContent>
          </AccordionItem>
        </Accordion>
      );
      const trigger = screen.getByRole('button').element();
      expect(trigger.scrollWidth).toBeLessThanOrEqual(trigger.clientWidth);
      expect(trigger.getBoundingClientRect().height).toBeGreaterThan(40);
      const style = getComputedStyle(trigger);
      expect(wcagContrast(style.color, style.backgroundColor)).toBeGreaterThanOrEqual(4.5);
      const item = screen.container.querySelector('[data-slot="accordion-item"]')!;
      expect(getComputedStyle(item).borderRadius).toBe('8px');
    }
  );
});
