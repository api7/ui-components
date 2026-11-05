import type { RelativeDateRangeValue } from './relative-date-range';
import { RelativeDateRangePicker } from './relative-date-range-picker';
import { ConfigProvider } from '@/config/config-provider';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

const NOW = 1_800_000_000;
const PRESETS = [
  { label: 'Last 15 minutes', from: 'now-15m', to: 'now' },
  { label: 'Last 1 hour', from: 'now-1h', to: 'now' },
  { label: 'Last 6 hours', from: 'now-6h', to: 'now' },
];

async function open(value: RelativeDateRangeValue = { from: 'now-5m', to: 'now' }) {
  const onChange = vi.fn();
  await render(
    <RelativeDateRangePicker
      value={value}
      onChange={onChange}
      presets={PRESETS}
      maxSpanSeconds={30 * 86_400}
      now={() => NOW}
    />
  );
  await userEvent.click(page.getByRole('button', { name: /Last|~/ }));
  return onChange;
}

async function type(label: string, text: string) {
  await userEvent.fill(page.getByRole('textbox', { name: label, exact: true }), text);
}

const field = (label: string) =>
  (page.getByRole('textbox', { name: label, exact: true }).element() as HTMLInputElement).value;

function dayButton(isoDate: string): HTMLElement {
  const element = document.querySelector(`button[data-day="${isoDate}"]`);
  if (!element) throw new Error(`Expected a day button for ${isoDate}`);
  return element as HTMLElement;
}

describe('RelativeDateRangePicker', () => {
  it('says a range that ends now by its length', async () => {
    await render(
      <RelativeDateRangePicker
        value={{ from: 'now-5m', to: 'now' }}
        onChange={vi.fn()}
        presets={PRESETS}
        maxSpanSeconds={86_400}
        now={() => NOW}
      />
    );
    await expect.element(page.getByRole('button', { name: 'Last 5 minutes' })).toBeVisible();
  });

  it('says it in zh-CN', async () => {
    await render(
      <ConfigProvider locale="zh-CN">
        <RelativeDateRangePicker
          value={{ from: 'now-5m', to: 'now' }}
          onChange={vi.fn()}
          presets={PRESETS}
          maxSpanSeconds={86_400}
          now={() => NOW}
        />
      </ConfigProvider>
    );
    await userEvent.click(page.getByRole('button', { name: '最近 5 分钟' }));
    await expect.element(page.getByRole('textbox', { name: '开始', exact: true })).toBeVisible();
    await expect.element(page.getByRole('button', { name: '应用' })).toBeVisible();
    await expect.element(page.getByText('浏览器时区', { exact: false })).toBeVisible();
  });

  it('applies a preset at once, as the two ends it is made of', async () => {
    const onChange = await open();
    await userEvent.click(page.getByRole('button', { name: 'Last 1 hour', exact: true }));
    expect(onChange).toHaveBeenCalledWith({ from: 'now-1h', to: 'now' });
  });

  it('shows the ends of the range in the fields, to be changed', async () => {
    await open({ from: 'now-2h', to: 'now-1h' });
    await expect.element(page.getByRole('textbox', { name: 'From', exact: true })).toHaveValue('now-2h');
    await expect.element(page.getByRole('textbox', { name: 'To', exact: true })).toHaveValue('now-1h');
  });

  it('applies what is typed, written in the one way', async () => {
    const onChange = await open();
    await type('From', 'now - 90m');
    await type('To', 'now-30m');
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    expect(onChange).toHaveBeenCalledWith({ from: 'now-90m', to: 'now-30m' });
  });

  it('keeps a moment that is typed as the moment it is, in UTC', async () => {
    const onChange = await open();
    await type('From', '2027-01-10T00:00:00Z');
    await type('To', 'now');
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    expect(onChange).toHaveBeenCalledWith({ from: '2027-01-10T00:00:00Z', to: 'now' });
  });

  it('narrows the quick ranges to what is searched', async () => {
    await open();
    await userEvent.fill(page.getByRole('textbox', { name: 'Search quick ranges' }), 'hour');
    await expect.element(page.getByRole('button', { name: 'Last 1 hour', exact: true })).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Last 6 hours', exact: true })).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Last 15 minutes', exact: true })).not.toBeInTheDocument();
  });

  it('marks the quick range that is the range now chosen', async () => {
    await open({ from: 'now-1h', to: 'now' });
    const list = page.getByRole('list', { name: 'Quick ranges' });
    await expect
      .element(list.getByRole('button', { name: 'Last 1 hour', exact: true }))
      .toHaveAttribute('aria-pressed', 'true');
    await expect
      .element(list.getByRole('button', { name: 'Last 6 hours', exact: true }))
      .toHaveAttribute('aria-pressed', 'false');
  });

  it('shows no calendar until a button asks for it, and closes it again', async () => {
    await open();
    await expect.element(page.getByRole('grid')).not.toBeInTheDocument();
    await userEvent.click(page.getByRole('button', { name: 'Open the calendar, From' }));
    await expect.element(page.getByRole('grid')).toBeVisible();
    await expect
      .element(page.getByRole('button', { name: 'Close the calendar, From' }))
      .toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(page.getByRole('button', { name: 'Close the calendar', exact: true }));
    await expect.element(page.getByRole('grid')).not.toBeInTheDocument();
    await expect
      .element(page.getByRole('button', { name: 'Open the calendar, From' }))
      .toHaveAttribute('aria-expanded', 'false');
  });

  it('lets the month and the year of the calendar be chosen from lists', async () => {
    await open();
    await userEvent.click(page.getByRole('button', { name: 'Open the calendar, From' }));
    const [month, year] = Array.from(document.querySelectorAll<HTMLSelectElement>('[data-slot=calendar] select'));
    expect(month.value).toBe('0');
    expect(year.value).toBe('2027');
    await userEvent.selectOptions(year, '2026');
    await expect.element(page.getByRole('grid', { name: /2026/ })).toBeVisible();
  });

  it('makes the range from two days, the earlier one the start whichever is pressed first', async () => {
    await open();
    await userEvent.click(page.getByRole('button', { name: 'Open the calendar, To' }));
    await userEvent.click(dayButton('2027-01-12'));
    expect(field('From')).toBe(`2027-01-12 00:00:00`);
    expect(field('To')).toBe(`2027-01-12 23:59:59`);
    await userEvent.click(dayButton('2027-01-03'));
    expect(field('From')).toBe('2027-01-03 00:00:00');
    expect(field('To')).toBe('2027-01-12 23:59:59');
  });

  it('keeps the clock that was typed in an end when a day is picked for it', async () => {
    await open();
    await type('From', '2026-12-02 08:30:15');
    await type('To', '2026-12-04 17:45:00');
    await userEvent.click(page.getByRole('button', { name: 'Open the calendar, From' }));
    await userEvent.click(dayButton('2026-12-05'));
    await userEvent.click(dayButton('2026-12-09'));
    expect(field('From')).toBe('2026-12-05 08:30:15');
    expect(field('To')).toBe('2026-12-09 17:45:00');
  });

  it('says the zone of the browser', async () => {
    await open();
    await expect.element(page.getByText('Browser time', { exact: false })).toBeVisible();
    await expect.element(page.getByText(/^UTC[+-]\d\d:\d\d$/)).toBeVisible();
  });

  it.each([
    ['soon', 'now', 'From: '],
    ['now-1h', 'later', 'To: '],
    ['now', 'now-5m', 'must end after'],
    ['now-31d', 'now', 'longer than 30 days'],
  ])('does not apply %j to %j and says why', async (from, to, reason) => {
    const onChange = await open();
    await type('From', from);
    await type('To', to);
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    expect(onChange).not.toHaveBeenCalled();
    await expect.element(page.getByRole('alert')).toMatchTextContent(reason);
  });
});
