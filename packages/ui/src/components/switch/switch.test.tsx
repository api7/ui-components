import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { Field, FieldLabel } from '@/components/field/field';
import { Switch } from './switch';

describe('Switch', () => {
  it('switches on and off', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>
          <Switch size="sm" /> Enabled
        </FieldLabel>
      </Field>,
    );
    const toggle = screen.getByRole('switch', { name: 'Enabled' });
    await userEvent.click(toggle);
    await expect.element(toggle).toBeChecked();
    await expect.element(toggle).toHaveAttribute('data-size', 'sm');
  });

  it('positions the thumb 2px inside the track for both sizes, checked and unchecked', async () => {
    async function waitForStableRect(el: HTMLElement): Promise<DOMRect> {
      let previous: DOMRect | null = null;
      for (let attempt = 0; attempt < 50; attempt += 1) {
        const rect = el.getBoundingClientRect();
        if (previous && Math.abs(rect.x - previous.x) < 0.01 && Math.abs(rect.y - previous.y) < 0.01) {
          return rect;
        }
        previous = rect;
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      return previous as DOMRect;
    }

    for (const size of ['md', 'sm'] as const) {
      const screen = await render(
        <Field>
          <FieldLabel>
            <Switch size={size} /> Enabled
          </FieldLabel>
        </Field>,
      );
      const toggle = screen.getByRole('switch', { name: 'Enabled' });
      const track = toggle.element() as HTMLElement;
      const thumb = screen.container.querySelector('[data-slot="switch-thumb"]') as HTMLElement;

      const trackRect = track.getBoundingClientRect();
      const uncheckedRect = await waitForStableRect(thumb);
      expect(uncheckedRect.left - trackRect.left).toBeCloseTo(2, 0);
      expect(uncheckedRect.top + uncheckedRect.height / 2 - (trackRect.top + trackRect.height / 2)).toBeCloseTo(0, 0);

      await userEvent.click(toggle);
      const checkedRect = await waitForStableRect(thumb);
      expect(trackRect.right - checkedRect.right).toBeCloseTo(2, 0);
      expect(checkedRect.top + checkedRect.height / 2 - (trackRect.top + trackRect.height / 2)).toBeCloseTo(0, 0);

      await screen.unmount();
    }
  });
});
