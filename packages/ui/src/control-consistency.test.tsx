import { Button } from './components/button/button';
import { Checkbox } from './components/checkbox/checkbox';
import { Input } from './components/input/input';
import { Pagination } from './components/pagination/pagination';
import { RadioGroup, RadioGroupItem } from './components/radio-group/radio-group';
import { Textarea } from './components/textarea/textarea';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

const style = (element: Element) => getComputedStyle(element);
// The color of the 2px ring of a focused element, from the computed box shadow (the color comes first in Chromium).
const ringColor = (element: Element) =>
  style(element)
    .boxShadow.split(/,(?![^(]*\))/)
    .find((shadow) => !shadow.includes('inset') && /(?:-?[\d.]+px\s+){3}2px/.test(shadow))
    ?.replace(/(?:-?[\d.]+px\s*)+/, '')
    .trim();

describe('Control consistency', () => {
  it('draws the border of every interactive control with the input color', async () => {
    const screen = await render(
      <div>
        <Input aria-label="Input" />
        <Textarea aria-label="Textarea" />
        <Button variant="outline">Outline</Button>
        <Checkbox aria-label="Checkbox" />
        <RadioGroup>
          <RadioGroupItem value="a" aria-label="Radio" />
        </RadioGroup>
        <Pagination pageIndex={1} pageSize={10} rowCount={100} onPageIndexChange={vi.fn()} onPageSizeChange={vi.fn()} />
      </div>
    );
    const input = style(screen.getByLabelText('Input').element()).borderTopColor;
    const controls = {
      textarea: screen.getByLabelText('Textarea').element(),
      outlineButton: screen.getByRole('button', { name: 'Outline' }).element(),
      checkbox: screen.getByRole('checkbox', { name: 'Checkbox' }).element(),
      radio: screen.getByRole('radio', { name: 'Radio' }).element(),
    };
    for (const [name, element] of Object.entries(controls)) {
      expect(style(element).borderTopColor, name).toBe(input);
    }
    const nav = screen.getByRole('navigation').element();
    const arrows = [...nav.querySelectorAll('button')].filter((button) => style(button).borderTopWidth === '1px');
    expect(arrows.length).toBeGreaterThanOrEqual(2);
    for (const arrow of arrows) {
      expect(style(arrow).borderTopColor, 'pagination arrow').toBe(input);
    }
  });

  it('rings a focused text control and a focused button with the same color', async () => {
    const screen = await render(
      <div>
        <Input aria-label="Input" />
        <Button variant="outline">Outline</Button>
        <Checkbox aria-label="Checkbox" />
      </div>
    );
    const input = screen.getByLabelText('Input').element();
    const button = screen.getByRole('button', { name: 'Outline' }).element();
    const checkbox = screen.getByRole('checkbox', { name: 'Checkbox' }).element();
    await userEvent.tab();
    expect(input.matches(':focus-visible')).toBe(true);
    const expected = ringColor(input);
    expect(expected).toBeTruthy();
    await userEvent.tab();
    expect(button.matches(':focus-visible')).toBe(true);
    expect(ringColor(button)).toBe(expected);
    await userEvent.tab();
    expect(checkbox.matches(':focus-visible')).toBe(true);
    expect(ringColor(checkbox)).toBe(expected);
  });
});
