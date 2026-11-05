import { Steps, type StepsItem } from './steps';
import { ConfigProvider } from '@/config/config-provider';
import { resolveRef, themes } from '@/tokens/semantic';
import { wcagContrast } from 'culori';
import { createRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

const items: StepsItem[] = [
  { title: 'Details' },
  { title: 'Review', description: 'Check your entries.' },
  { title: 'Publish' },
];

afterEach(() => document.documentElement.removeAttribute('data-theme'));

describe('Steps', () => {
  it('renders an ordered progress list without buttons by default', async () => {
    const screen = await render(<Steps items={items} current={1} aria-label="Publish progress" />);
    expect(screen.getByRole('list', { name: 'Publish progress' }).element().tagName).toBe('OL');
    const steps = screen.getByRole('listitem').elements();
    expect(steps).toHaveLength(3);
    expect(steps[0]).toMatchTextContent('Completed');
    expect(steps[1]).toHaveAttribute('aria-current', 'step');
    expect(steps[1]).toMatchTextContent('In progress');
    expect(steps[2]).toMatchTextContent('Not started');
    expect(screen.container.querySelectorAll('button, [tabindex]')).toHaveLength(0);
    expect(screen.container.querySelectorAll('[aria-current]')).toHaveLength(1);
  });

  it('requests a change but waits for the controlled current prop', async () => {
    const onStepChange = vi.fn();
    const screen = await render(<Steps items={items} onStepChange={onStepChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Review' }));
    expect(onStepChange).toHaveBeenCalledExactlyOnceWith(1);
    await expect.element(screen.getByRole('button', { name: 'Details' })).toHaveAttribute('aria-current', 'step');
    await screen.rerender(<Steps items={items} current={1} onStepChange={onStepChange} />);
    await expect.element(screen.getByRole('button', { name: 'Review' })).toHaveAttribute('aria-current', 'step');
  });

  it('uses native button keyboard navigation, skips disabled steps and shows a focus ring', async () => {
    const onStepChange = vi.fn();
    const screen = await render(
      <Steps items={[items[0], { ...items[1], disabled: true }, items[2]]} onStepChange={onStepChange} />
    );
    const first = screen.getByRole('button', { name: 'Details' });
    const last = screen.getByRole('button', { name: 'Publish' });
    first.element().focus();
    await userEvent.tab();
    await expect.element(last).toHaveFocus();
    expect(getComputedStyle(last.element()).boxShadow).not.toBe('none');
    await userEvent.keyboard('{Enter}');
    expect(onStepChange).toHaveBeenLastCalledWith(2);
    await userEvent.keyboard(' ');
    expect(onStepChange).toHaveBeenCalledTimes(2);
  });

  it('does not activate disabled steps or the current step, or submit a parent form', async () => {
    const onStepChange = vi.fn();
    const onSubmit = vi.fn((event) => event.preventDefault());
    const screen = await render(
      <form onSubmit={onSubmit}>
        <Steps items={[items[0], { ...items[1], disabled: true }, items[2]]} onStepChange={onStepChange} />
      </form>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Details' }));
    const review = screen.getByRole('button', { name: 'Review' });
    await expect.element(review).toBeDisabled();
    await userEvent.click(review, { force: true });
    expect(onStepChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Publish' }));
    expect(onStepChange).toHaveBeenCalledExactlyOnceWith(2);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('disables every step while a caller is busy', async () => {
    const onStepChange = vi.fn();
    const screen = await render(<Steps items={items} disabled onStepChange={onStepChange} />);
    for (const button of screen.getByRole('button').elements()) expect(button).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Review' }), { force: true });
    expect(onStepChange).not.toHaveBeenCalled();
  });

  it('announces status and description separately from the step title', async () => {
    const screen = await render(<Steps items={items} current={1} status="error" onStepChange={vi.fn()} />);
    await expect
      .element(screen.getByRole('button', { name: 'Review' }))
      .toHaveAccessibleDescription('Error Check your entries.');
    await expect.element(screen.getByRole('button', { name: 'Details' })).toHaveAccessibleDescription('Completed');
  });

  it('lets an item override its inferred status and supply a decorative icon', async () => {
    const screen = await render(
      <Steps
        current={1}
        status="error"
        items={[
          { title: 'Details', status: 'error' },
          { title: 'Review', status: 'wait', icon: <svg data-testid="custom-icon" /> },
          items[2],
        ]}
      />
    );
    expect(screen.getByRole('listitem').elements()[0]).toMatchTextContent('Error');
    expect(screen.getByRole('listitem').elements()[1]).toMatchTextContent('Not started');
    expect(screen.getByTestId('custom-icon').element().parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('supports completion, empty and single-step lists without a trailing connector', async () => {
    const screen = await render(<Steps items={items} current={items.length} />);
    expect(screen.container.querySelector('[aria-current]')).toBeNull();
    for (const step of screen.getByRole('listitem').elements()) expect(step).toMatchTextContent('Completed');
    expect(screen.container.querySelectorAll('[data-slot="steps-separator"]')).toHaveLength(2);
    await screen.rerender(<Steps items={[items[0]]} />);
    expect(screen.container.querySelector('[data-slot="steps-separator"]')).toBeNull();
    await screen.rerender(<Steps items={[]} />);
    expect(screen.container.querySelector('[aria-current]')).toBeNull();
    expect(screen.container.querySelectorAll('li')).toHaveLength(0);
  });

  it.each([-1, NaN, Infinity])('handles an invalid current index (%s) as the first step', async (current) => {
    const screen = await render(<Steps items={items} current={current} />);
    expect(screen.getByRole('listitem').elements()[0]).toHaveAttribute('aria-current', 'step');
  });

  it('rounds fractional indexes down and treats indexes beyond the end as complete', async () => {
    const screen = await render(<Steps items={items} current={1.8} />);
    expect(screen.getByRole('listitem').elements()[1]).toHaveAttribute('aria-current', 'step');
    await screen.rerender(<Steps items={items} current={99} />);
    expect(screen.container.querySelector('[aria-current]')).toBeNull();
    for (const step of screen.getByRole('listitem').elements()) expect(step).toMatchTextContent('Completed');
  });

  it('localizes its name and status text and accepts message overrides', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN" messages={{ steps: { error: '请检查内容' } }}>
        <Steps items={items} current={1} status="error" onStepChange={vi.fn()} />
      </ConfigProvider>
    );
    await expect.element(screen.getByRole('list', { name: '步骤' })).toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Details' })).toHaveAccessibleDescription('已完成');
    await expect
      .element(screen.getByRole('button', { name: 'Review' }))
      .toHaveAccessibleDescription('请检查内容 Check your entries.');
  });

  it('preserves native props, class overrides and the root ref', async () => {
    const ref = createRef<HTMLOListElement>();
    const screen = await render(
      <Steps items={items} ref={ref} id="progress" className="p-3" aria-labelledby="title" />
    );
    expect(ref.current).toBe(screen.container.querySelector('#progress'));
    expect(ref.current).toHaveAttribute('aria-labelledby', 'title');
    expect(ref.current).toHaveClass('p-3');
    expect(ref.current).not.toHaveClass('p-1');
  });

  it('keeps status description IDs unique across multiple instances', async () => {
    const screen = await render(
      <>
        <Steps items={items} onStepChange={vi.fn()} />
        <Steps items={items} onStepChange={vi.fn()} />
      </>
    );
    const ids = [...screen.container.querySelectorAll('[id]')].map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(['horizontal', 'vertical'] as const)(
    'wraps long text in a narrow %s list and connects indicator centers',
    async (orientation) => {
      const screen = await render(
        <div style={{ width: 280 }}>
          <Steps
            orientation={orientation}
            items={[
              { title: 'A long step title that wraps over several lines', description: 'x'.repeat(100) },
              items[1],
              items[2],
            ]}
          />
        </div>
      );
      const list = screen.getByRole('list').element() as HTMLElement;
      expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
      const indicators = [...screen.container.querySelectorAll('[data-slot="steps-indicator"]')].map((el) =>
        el.getBoundingClientRect()
      );
      const line = screen.container.querySelector('[data-slot="steps-separator"]')!.getBoundingClientRect();
      expect(indicators[0].width).toBe(24);
      expect(indicators[0].height).toBe(24);
      if (orientation === 'horizontal') {
        expect(indicators[1].top).toBe(indicators[0].top);
        expect(line.left).toBeCloseTo(indicators[0].left + 12, 0);
        expect(line.right).toBeCloseTo(indicators[1].left + 12, 0);
      } else {
        expect(indicators[1].top).toBeGreaterThan(indicators[0].bottom);
        expect(line.top).toBeCloseTo(indicators[0].top + 12, 0);
        expect(line.bottom).toBeCloseTo(indicators[1].top + 12, 0);
      }
    }
  );

  it.each(['light', 'dark'] as const)('keeps titles and indicator icons readable in the %s theme', async (theme) => {
    document.documentElement.dataset.theme = theme;
    const screen = await render(
      <Steps items={(['wait', 'process', 'finish', 'error'] as const).map((status) => ({ title: status, status }))} />
    );
    const background = resolveRef(themes[theme].background);
    for (const title of screen.container.querySelectorAll('[data-slot="steps-title"]')) {
      expect(wcagContrast(getComputedStyle(title).color, background)).toBeGreaterThanOrEqual(4.5);
    }
    for (const indicator of screen.container.querySelectorAll('[data-slot="steps-indicator"]')) {
      const style = getComputedStyle(indicator);
      expect(wcagContrast(style.color, style.backgroundColor)).toBeGreaterThanOrEqual(3);
    }
  });

  it('can drive a controlled flow forward and back', async () => {
    function Flow() {
      const [current, setCurrent] = useState(0);
      return <Steps items={items} current={current} onStepChange={setCurrent} />;
    }
    const screen = await render(<Flow />);
    await userEvent.click(screen.getByRole('button', { name: 'Review' }));
    await expect.element(screen.getByRole('button', { name: 'Review' })).toHaveAttribute('aria-current', 'step');
    await userEvent.click(screen.getByRole('button', { name: 'Details' }));
    await expect
      .element(screen.getByRole('button', { name: 'Review' }))
      .toHaveAccessibleDescription('Not started Check your entries.');
  });
});
