import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { Field, FieldLabel } from '@/components/field/field';
import { Checkbox } from './checkbox';

describe('Checkbox', () => {
  it('toggles a labelled checkbox', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>
          <Checkbox /> Enable plugin
        </FieldLabel>
      </Field>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Enable plugin' });
    await expect.element(checkbox).not.toBeChecked();
    await userEvent.click(checkbox);
    await expect.element(checkbox).toBeChecked();
    await expect.element(checkbox).toHaveClass('asu:rounded-sm');
  });

  it('shows the primary fill and a minus icon while indeterminate', async () => {
    const screen = await render(
      <div>
        <Checkbox indeterminate readOnly aria-label="Select all" />
        <div data-testid="reference" className="asu:bg-primary" />
      </div>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Select all' });
    await expect.element(checkbox).toHaveAttribute('aria-checked', 'mixed');
    expect(screen.container.querySelector('svg.lucide-minus')).not.toBeNull();
    expect(screen.container.querySelector('svg.lucide-check')).toBeNull();

    const reference = screen.getByTestId('reference').element() as HTMLElement;
    await expect
      .poll(() => getComputedStyle(checkbox.element() as HTMLElement).backgroundColor)
      .toBe(getComputedStyle(reference).backgroundColor);
  });

  it('does not double-dim a disabled checkbox nested in a disabled FieldLabel', async () => {
    const screen = await render(
      <Field disabled>
        <FieldLabel>
          <Checkbox disabled /> Enable plugin
        </FieldLabel>
      </Field>,
    );
    const checkboxEl = screen.getByRole('checkbox', { name: 'Enable plugin' }).element() as HTMLElement;
    let opacity = 1;
    let node: HTMLElement | null = checkboxEl;
    while (node) {
      opacity *= parseFloat(getComputedStyle(node).opacity || '1');
      node = node.parentElement;
    }
    expect(opacity).toBeCloseTo(0.5, 2);
  });
});
