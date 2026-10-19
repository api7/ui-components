import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { ConfigProvider } from '@/config/config-provider';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/field/field';
import { NumberField } from './number-field';

describe('NumberField', () => {
  it('shows values without group separators by default', async () => {
    const screen = await render(<NumberField aria-label="Port" defaultValue={8888} />);
    await expect.element(screen.getByRole('textbox', { name: 'Port' })).toHaveValue('8888');
  });

  it('merges a custom format with the ungrouped default and lets it opt into grouping', async () => {
    const screen = await render(
      <>
        <NumberField aria-label="Fixed" defaultValue={8888} format={{ minimumFractionDigits: 2 }} />
        <NumberField aria-label="Grouped" defaultValue={8888} format={{ useGrouping: true }} />
      </>,
    );
    await expect.element(screen.getByRole('textbox', { name: 'Fixed' })).toHaveValue('8888.00');
    await expect.element(screen.getByRole('textbox', { name: 'Grouped' })).toHaveValue('8,888');
  });

  it('is labelled by FieldLabel, left-aligns the value, hides the stepper by default, and arrow keys still step', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>Retries</FieldLabel>
        <NumberField defaultValue={1} min={0} max={3} />
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Retries' });
    await expect.element(input).toHaveClass('asu:text-left');
    expect(screen.container.querySelector('[role="button"], button')).toBeNull();

    (input.element() as HTMLInputElement).focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect.element(input).toHaveValue('2');
  });

  it('shows the stepper column when showStepper is set, steps the value, and localizes the labels', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>Retries</FieldLabel>
        <NumberField defaultValue={1} min={0} max={3} showStepper />
      </Field>,
    );
    const increment = screen.getByRole('button', { name: 'Increase', exact: true });
    const decrement = screen.getByRole('button', { name: 'Decrease', exact: true });
    await userEvent.click(increment);
    await expect.element(screen.getByRole('textbox', { name: 'Retries' })).toHaveValue('2');
    await userEvent.click(decrement);
    await userEvent.click(decrement);
    await expect.element(screen.getByRole('textbox', { name: 'Retries' })).toHaveValue('0');
  });

  it('localizes the stepper labels for zh-CN and lets a prop win', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <NumberField defaultValue={1} showStepper incrementLabel="Add one" />
      </ConfigProvider>,
    );
    await expect.element(screen.getByRole('button', { name: 'Add one', exact: true })).toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: '减少', exact: true })).toBeInTheDocument();
  });

  it('renders a visible unit addon and associates it with the input as an accessible description', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>Timeout</FieldLabel>
        <NumberField defaultValue={60} unit="秒" />
      </Field>,
    );
    const unit = screen.container.querySelector('[data-slot="number-field-unit"]') as HTMLElement;
    expect(unit).not.toBeNull();
    expect(unit.textContent).toBe('秒');

    const input = screen.getByRole('textbox', { name: 'Timeout' }).element() as HTMLInputElement;
    const describedBy = input.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy as string)?.textContent).toBe('秒');
  });

  it('merges the unit description with an enclosing FieldDescription in aria-describedby', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>Timeout</FieldLabel>
        <NumberField defaultValue={60} unit="秒" />
        <FieldDescription>建立连接的超时时间。</FieldDescription>
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Timeout' }).element() as HTMLInputElement;
    const ids = (input.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
    expect(ids.length).toBeGreaterThanOrEqual(2);
    const combined = ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
    expect(combined).toContain('秒');
    expect(combined).toContain('建立连接的超时时间。');
  });

  it('merges the FieldError text into aria-describedby alongside the unit while the field is invalid', async () => {
    const screen = await render(
      <Field invalid>
        <FieldLabel>Timeout</FieldLabel>
        <NumberField defaultValue={60} unit="秒" />
        <FieldError match>Value is required.</FieldError>
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Timeout' }).element() as HTMLInputElement;
    const ids = (input.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
    expect(ids.length).toBeGreaterThanOrEqual(2);
    const combined = ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
    expect(combined).toContain('秒');
    expect(combined).toContain('Value is required.');
  });

  it('dims the unit addon along with the group when the field is disabled', async () => {
    const screen = await render(
      <Field disabled>
        <FieldLabel>Timeout</FieldLabel>
        <NumberField defaultValue={60} unit="秒" disabled />
      </Field>,
    );
    const unit = screen.container.querySelector('[data-slot="number-field-unit"]') as HTMLElement;
    await expect.element(unit).toHaveClass('asu:group-data-disabled/number-field:opacity-50');
    await expect.poll(() => getComputedStyle(unit).opacity).toBe('0.5');
  });

  it('matches the disabled look of other controls on the group', async () => {
    const screen = await render(<NumberField aria-label="Retries" defaultValue={1} disabled />);
    const group = screen.container.querySelector('[data-slot="number-field-group"]') as HTMLElement;
    await expect.element(group).toHaveClass('asu:data-disabled:bg-muted', 'asu:data-disabled:cursor-not-allowed');
    expect(group.getAttribute('data-disabled')).toBe('');
  });

  it('renders no unit addon for a falsy unit', async () => {
    const screen = await render(
      <div>
        <NumberField aria-label="A" defaultValue={1} unit={undefined} />
        <NumberField aria-label="B" defaultValue={1} unit={false} />
      </div>,
    );
    expect(screen.container.querySelectorAll('[data-slot="number-field-unit"]').length).toBe(0);
  });

  it('renders a numeric zero unit inside the unit slot rather than as a stray text node', async () => {
    const screen = await render(<NumberField aria-label="Progress" defaultValue={1} unit={0} />);
    const unitEl = screen.container.querySelector('[data-slot="number-field-unit"]');
    expect(unitEl).not.toBeNull();
    expect(unitEl?.textContent).toBe('0');
  });

  it('marks the input and the group invalid while the enclosing Field is invalid', async () => {
    const screen = await render(
      <Field invalid>
        <FieldLabel>Retries</FieldLabel>
        <NumberField defaultValue={1} />
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Retries' });
    await expect.element(input).toHaveAttribute('aria-invalid', 'true');
    const group = screen.container.querySelector('[data-slot="number-field-group"]') as HTMLElement;
    expect(group.getAttribute('data-invalid')).toBe('');
    await expect.element(group).toHaveClass('asu:data-invalid:border-destructive');
  });

  it('exposes an accessible name from a standalone aria-label instead of the root div', async () => {
    const screen = await render(<NumberField aria-label="Retries" />);
    const input = screen.getByRole('textbox', { name: 'Retries', exact: true });
    await expect.element(input).toBeInTheDocument();
    const root = screen.container.querySelector('[data-slot="number-field"]') as HTMLElement;
    expect(root.getAttribute('aria-label')).toBeNull();
  });

  it('joins a consumer aria-describedby with the unit id, consumer ids first', async () => {
    const screen = await render(<NumberField aria-label="Timeout" aria-describedby="consumer-hint" unit="秒" />);
    const input = screen.getByRole('textbox', { name: 'Timeout' }).element() as HTMLInputElement;
    const ids = (input.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
    expect(ids[0]).toBe('consumer-hint');
    const unitId = screen.container.querySelector('[data-slot="number-field-unit"]')?.id;
    expect(ids).toContain(unitId);
  });

  it('aligns the stepper column and the unit addon with the group, and splits the stepper buttons evenly', async () => {
    async function waitForStableRect(el: HTMLElement): Promise<DOMRect> {
      let previous: DOMRect | null = null;
      for (let attempt = 0; attempt < 50; attempt += 1) {
        const rect = el.getBoundingClientRect();
        if (previous && Math.abs(rect.height - previous.height) < 0.01 && Math.abs(rect.top - previous.top) < 0.01) {
          return rect;
        }
        previous = rect;
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      return previous as DOMRect;
    }

    const screen = await render(
      <Field>
        <FieldLabel>Timeout</FieldLabel>
        <NumberField defaultValue={60} showStepper unit="秒" />
      </Field>,
    );
    const group = screen.container.querySelector('[data-slot="number-field-group"]') as HTMLElement;
    const stepper = screen.container.querySelector('[data-slot="number-field-stepper"]') as HTMLElement;
    const unit = screen.container.querySelector('[data-slot="number-field-unit"]') as HTMLElement;
    const increment = screen.container.querySelector('[data-slot="number-field-increment"]') as HTMLElement;
    const decrement = screen.container.querySelector('[data-slot="number-field-decrement"]') as HTMLElement;

    const groupRect = await waitForStableRect(group);
    const stepperRect = await waitForStableRect(stepper);
    const unitRect = await waitForStableRect(unit);
    const incrementRect = await waitForStableRect(increment);
    const decrementRect = await waitForStableRect(decrement);

    // The stepper column sits inside the group's own 1px border, so its box is
    // inset by the border width from the group's outer (border-box) rect.
    const groupBorderTop = parseFloat(getComputedStyle(group).borderTopWidth);
    const groupBorderBottom = parseFloat(getComputedStyle(group).borderBottomWidth);
    expect(Math.abs(stepperRect.top - (groupRect.top + groupBorderTop))).toBeLessThanOrEqual(0.5);
    expect(Math.abs(stepperRect.bottom - (groupRect.bottom - groupBorderBottom))).toBeLessThanOrEqual(0.5);
    // The unit addon is a sibling of the group, not nested inside its border, so its
    // outer box should be flush with the group's outer box.
    expect(Math.abs(unitRect.top - groupRect.top)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(unitRect.bottom - groupRect.bottom)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(incrementRect.height - decrementRect.height)).toBeLessThanOrEqual(0.5);
  });
});
