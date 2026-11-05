import { Calendar } from './calendar';
import { ConfigProvider } from '@/config/config-provider';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { enUS } from 'react-day-picker/locale';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

/** DayPicker's range selection is fully controlled; a plain onSelect prop with no `selected` never accumulates a range. */
function ControlledRangeCalendar({
  onSelect,
  ...props
}: {
  onSelect: (range: DateRange | undefined) => void;
  defaultMonth: Date;
  numberOfMonths?: number;
  resetOnSelect?: boolean;
}) {
  const [range, setRange] = useState<DateRange | undefined>();
  return (
    <Calendar
      mode="range"
      selected={range}
      onSelect={(next) => {
        setRange(next);
        onSelect(next);
      }}
      {...props}
    />
  );
}

function dayButton(container: HTMLElement, isoDate: string): HTMLElement {
  const element = container.querySelector(`button[data-day="${isoDate}"]`);
  if (!element) throw new Error(`Expected a day button for ${isoDate}`);
  return element as HTMLElement;
}

function dayCell(container: HTMLElement, isoDate: string): HTMLElement {
  const element = container.querySelector(`td[data-day="${isoDate}"]`);
  if (!element) throw new Error(`Expected a day cell for ${isoDate}`);
  return element as HTMLElement;
}

function headerCell(container: HTMLElement, text: string): HTMLElement {
  const cells = Array.from(container.querySelectorAll('thead th')) as HTMLElement[];
  const match = cells.find((cell) => cell.textContent === text);
  if (!match) throw new Error(`Expected a weekday header cell for "${text}"`);
  return match;
}

// An app's own today highlight, the way the Calendar JSDoc documents it.
const appTodayStyle = document.createElement('style');
appTodayStyle.textContent = '.app-today > button { border: 1px solid var(--color-primary); }';
beforeAll(() => {
  document.head.append(appTodayStyle);
});
afterAll(() => {
  appTodayStyle.remove();
});

describe('Calendar', () => {
  it('keeps the dropdown caption chevrons on the same line as their labels', async () => {
    const screen = await render(<Calendar captionLayout="dropdown" defaultMonth={new Date(2026, 8, 1)} />);
    const labels = [...screen.container.querySelectorAll<HTMLElement>('.rdp-caption_label')];
    expect(labels.length).toBe(2);
    for (const label of labels) {
      const box = label.getBoundingClientRect();
      const chevron = label.querySelector('svg');
      expect(chevron).not.toBeNull();
      const icon = (chevron as SVGElement).getBoundingClientRect();
      expect(box.height).toBeLessThanOrEqual(24);
      expect(icon.top).toBeGreaterThanOrEqual(box.top - 1);
      expect(icon.bottom).toBeLessThanOrEqual(box.bottom + 1);
    }
  });

  it('calls onSelect with the clicked date in single mode', async () => {
    const onSelect = vi.fn();
    const screen = await render(<Calendar mode="single" defaultMonth={new Date(2026, 8, 1)} onSelect={onSelect} />);
    await userEvent.click(dayButton(screen.container, '2026-09-15'));
    expect(onSelect.mock.calls.at(-1)?.[0].toDateString()).toBe(new Date(2026, 8, 15).toDateString());
  });

  it('calls onSelect with a range spanning two months', async () => {
    const onSelect = vi.fn();
    const screen = await render(
      <ControlledRangeCalendar numberOfMonths={2} defaultMonth={new Date(2026, 8, 1)} onSelect={onSelect} />
    );
    await userEvent.click(dayButton(screen.container, '2026-09-28'));
    await userEvent.click(dayButton(screen.container, '2026-10-05'));
    const range = onSelect.mock.calls.at(-1)?.[0];
    expect(range.from.toDateString()).toBe(new Date(2026, 8, 28).toDateString());
    expect(range.to.toDateString()).toBe(new Date(2026, 9, 5).toDateString());
  });

  it('starts a new range when a day is clicked after a complete range', async () => {
    const onSelect = vi.fn();
    const screen = await render(<ControlledRangeCalendar defaultMonth={new Date(2026, 8, 1)} onSelect={onSelect} />);
    await userEvent.click(dayButton(screen.container, '2026-09-10'));
    await userEvent.click(dayButton(screen.container, '2026-09-15'));
    await userEvent.click(dayButton(screen.container, '2026-09-03'));
    let range = onSelect.mock.calls.at(-1)?.[0];
    expect(range.from.toDateString()).toBe(new Date(2026, 8, 3).toDateString());
    expect(range.to).toBeUndefined();
    await userEvent.click(dayButton(screen.container, '2026-09-20'));
    range = onSelect.mock.calls.at(-1)?.[0];
    expect(range.from.toDateString()).toBe(new Date(2026, 8, 3).toDateString());
    expect(range.to.toDateString()).toBe(new Date(2026, 8, 20).toDateString());
    await userEvent.click(dayButton(screen.container, '2026-09-25'));
    range = onSelect.mock.calls.at(-1)?.[0];
    expect(range.from.toDateString()).toBe(new Date(2026, 8, 25).toDateString());
    expect(range.to).toBeUndefined();
  });

  it('stretches the existing range when resetOnSelect is false', async () => {
    const onSelect = vi.fn();
    const screen = await render(
      <ControlledRangeCalendar defaultMonth={new Date(2026, 8, 1)} onSelect={onSelect} resetOnSelect={false} />
    );
    await userEvent.click(dayButton(screen.container, '2026-09-10'));
    await userEvent.click(dayButton(screen.container, '2026-09-15'));
    await userEvent.click(dayButton(screen.container, '2026-09-20'));
    const range = onSelect.mock.calls.at(-1)?.[0];
    expect(range.from.toDateString()).toBe(new Date(2026, 8, 10).toDateString());
    expect(range.to.toDateString()).toBe(new Date(2026, 8, 20).toDateString());
  });

  it('keeps day text from being selected like page text', async () => {
    const screen = await render(<Calendar mode="range" defaultMonth={new Date(2026, 8, 1)} />);
    // The rule sits on the calendar root. Chromium reports it on the descendants as well, Firefox
    // reports their own `auto`, so the test looks for the nearest element that turns selection off.
    let element: HTMLElement | null = dayButton(screen.container, '2026-09-10');
    while (element && getComputedStyle(element).userSelect !== 'none') element = element.parentElement;
    expect(element).not.toBeNull();
  });

  it('draws the range fillers only toward a visible neighbouring part of the range', async () => {
    const fillerOf = (iso: string) => {
      const cell = dayButton(screen.container, iso).closest('td') as HTMLElement;
      return getComputedStyle(cell, '::after').position === 'absolute';
    };
    let screen = await render(
      <Calendar
        mode="range"
        defaultMonth={new Date(2026, 8, 1)}
        selected={{ from: new Date(2026, 8, 1), to: new Date(2026, 8, 3) }}
      />
    );
    expect(fillerOf('2026-09-01')).toBe(true);
    expect(fillerOf('2026-09-03')).toBe(true);
    await screen.unmount();

    screen = await render(
      <Calendar
        mode="range"
        defaultMonth={new Date(2026, 8, 1)}
        selected={{ from: new Date(2026, 8, 1), to: new Date(2026, 8, 1) }}
      />
    );
    expect(fillerOf('2026-09-01')).toBe(false);
    await screen.unmount();

    screen = await render(
      <Calendar
        mode="range"
        defaultMonth={new Date(2026, 8, 1)}
        selected={{ from: new Date(2026, 8, 12), to: new Date(2026, 8, 27) }}
        showWeekNumber
      />
    );
    // 12 September 2026 is a Saturday (row end) and 27 September is a Sunday (row start).
    expect(fillerOf('2026-09-12')).toBe(false);
    expect(fillerOf('2026-09-27')).toBe(false);
    await screen.unmount();

    screen = await render(
      <Calendar
        mode="range"
        defaultMonth={new Date(2026, 8, 1)}
        showOutsideDays={false}
        selected={{ from: new Date(2026, 8, 30), to: new Date(2026, 9, 2) }}
      />
    );
    // The day after 30 September is a hidden outside day in this one-month view.
    expect(fillerOf('2026-09-30')).toBe(false);
  });

  it('stops the range band at the day button edge on week row edges', async () => {
    const screen = await render(
      <Calendar
        mode="range"
        defaultMonth={new Date(2026, 8, 1)}
        selected={{ from: new Date(2026, 8, 1), to: new Date(2026, 8, 21) }}
      />
    );
    const band = (iso: string) => {
      const cell = dayButton(screen.container, iso).closest('td') as HTMLElement;
      const style = getComputedStyle(cell, '::before');
      return { left: style.left, right: style.right };
    };
    const buttonInset = (iso: string) => {
      const button = dayButton(screen.container, iso).getBoundingClientRect();
      const cell = (dayButton(screen.container, iso).closest('td') as HTMLElement).getBoundingClientRect();
      return { left: button.left - cell.left, right: cell.right - button.right };
    };
    // 6 September 2026 is a Sunday (row start), 12 September a Saturday (row end), 9 September mid-row.
    expect(parseFloat(band('2026-09-06').left)).toBeCloseTo(buttonInset('2026-09-06').left, 0);
    expect(parseFloat(band('2026-09-12').right)).toBeCloseTo(buttonInset('2026-09-12').right, 0);
    expect(band('2026-09-09')).toEqual({ left: '0px', right: '0px' });
  });

  it('keeps range-middle days unfilled while the range ends use the primary fill', async () => {
    const screen = await render(
      <Calendar
        mode="range"
        defaultMonth={new Date(2026, 8, 1)}
        selected={{ from: new Date(2026, 8, 10), to: new Date(2026, 8, 20) }}
      />
    );
    const fill = (iso: string) => getComputedStyle(dayButton(screen.container, iso)).backgroundColor;
    expect(fill('2026-09-15')).toBe('rgba(0, 0, 0, 0)');
    expect(fill('2026-09-10')).not.toBe('rgba(0, 0, 0, 0)');
    expect(fill('2026-09-10')).toBe(fill('2026-09-20'));
  });

  it('does not highlight today by default and lets an app opt in with its own class', async () => {
    const today = new Date(2026, 8, 27);
    const screen = await render(
      <>
        <Calendar
          mode="single"
          defaultMonth={new Date(2026, 8, 1)}
          today={today}
          labels={{ labelNav: () => 'Default nav' }}
        />
        <Calendar
          mode="single"
          defaultMonth={new Date(2026, 8, 1)}
          today={today}
          classNames={{ today: 'app-today' }}
          labels={{ labelNav: () => 'Custom nav' }}
        />
      </>
    );
    const [defaultToday, customToday] = [
      ...screen.container.querySelectorAll<HTMLElement>('button[data-day="2026-09-27"]'),
    ] as HTMLElement[];
    expect(getComputedStyle(defaultToday).borderTopWidth).toBe('0px');
    expect(getComputedStyle(customToday).borderTopWidth).toBe('1px');
    expect(getComputedStyle(customToday).borderTopColor).toBe('rgb(6, 95, 212)');
  });

  it('does not select a disabled day', async () => {
    const onSelect = vi.fn();
    const screen = await render(
      <Calendar
        mode="single"
        defaultMonth={new Date(2026, 8, 1)}
        disabled={new Date(2026, 8, 15)}
        onSelect={onSelect}
      />
    );
    await expect.element(dayButton(screen.container, '2026-09-15')).toBeDisabled();
    // A plain click waits for a disabled button to become enabled until the
    // action timeout, which made this test take as long as the test timeout.
    await userEvent.click(dayButton(screen.container, '2026-09-15'), { force: true });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('renders zh-CN month and weekday names from ConfigProvider', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <Calendar mode="single" defaultMonth={new Date(2026, 8, 1)} />
      </ConfigProvider>
    );
    expect(screen.container.textContent).toContain('2026年9月');
    expect(screen.container.textContent).toContain('一');
  });

  it('renders en-US month and weekday names by default', async () => {
    const screen = await render(<Calendar mode="single" defaultMonth={new Date(2026, 8, 1)} />);
    expect(screen.container.textContent).toContain('September 2026');
    expect(screen.container.textContent).toContain('Mo');
  });

  it('names a day button with the visible day number as a word of its own, without an ordinal', async () => {
    const screen = await render(<Calendar mode="single" defaultMonth={new Date(2026, 8, 1)} />);
    expect(dayButton(screen.container, '2026-09-01').getAttribute('aria-label')).toBe('Tuesday, September 1, 2026');
    expect(dayButton(screen.container, '2026-09-22').getAttribute('aria-label')).toBe('Tuesday, September 22, 2026');
  });

  it('keeps the today and selected wording of the locale in the day button name', async () => {
    const screen = await render(
      <Calendar
        mode="single"
        defaultMonth={new Date(2026, 8, 1)}
        selected={new Date(2026, 8, 2)}
        today={new Date(2026, 8, 1)}
      />
    );
    expect(dayButton(screen.container, '2026-09-01').getAttribute('aria-label')).toBe(
      'Today, Tuesday, September 1, 2026'
    );
    expect(dayButton(screen.container, '2026-09-02').getAttribute('aria-label')).toBe(
      'Wednesday, September 2, 2026, selected'
    );
  });

  it('names a day button in zh-CN with the day number in it', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <Calendar mode="single" defaultMonth={new Date(2026, 8, 1)} />
      </ConfigProvider>
    );
    expect(dayButton(screen.container, '2026-09-01').getAttribute('aria-label')).toBe('2026年9月1日 星期二');
  });

  it('lets an app replace the day button name through the labels prop', async () => {
    const screen = await render(
      <Calendar
        mode="single"
        defaultMonth={new Date(2026, 8, 1)}
        labels={{ labelDayButton: (date) => `Day ${date.getDate()}` }}
      />
    );
    expect(dayButton(screen.container, '2026-09-01').getAttribute('aria-label')).toBe('Day 1');
  });

  it('lets an explicit locale prop win over ConfigProvider', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <Calendar mode="single" defaultMonth={new Date(2026, 8, 1)} locale={enUS} />
      </ConfigProvider>
    );
    expect(screen.container.textContent).toContain('September 2026');
  });

  it('computes the shared visual spec colors for today, selected, and range-middle days', async () => {
    const screen = await render(
      <>
        <Calendar
          mode="range"
          today={new Date(2026, 8, 15)}
          classNames={{ today: 'app-today' }}
          defaultMonth={new Date(2026, 8, 1)}
          selected={{ from: new Date(2026, 8, 10), to: new Date(2026, 8, 20) }}
        />
        <div data-testid="bg-primary-ref" className="bg-primary" />
        <div data-testid="info-subtle-ref" className="bg-info-subtle" />
      </>
    );

    const primaryRef = screen.getByTestId('bg-primary-ref').element() as HTMLElement;
    const todayButton = dayButton(screen.container, '2026-09-15');
    await expect
      .poll(() => getComputedStyle(todayButton).borderTopColor)
      .toBe(getComputedStyle(primaryRef).backgroundColor);

    const rangeStartButton = dayButton(screen.container, '2026-09-10');
    await expect
      .poll(() => getComputedStyle(rangeStartButton).backgroundColor)
      .toBe(getComputedStyle(primaryRef).backgroundColor);

    const middleCell = dayCell(screen.container, '2026-09-12');
    const infoRef = screen.getByTestId('info-subtle-ref').element() as HTMLElement;
    await expect
      .poll(() => getComputedStyle(middleCell, '::before').backgroundColor)
      .toBe(getComputedStyle(infoRef).backgroundColor);
  });

  it('draws today and selected on equally sized, equally rounded day buttons', async () => {
    const screen = await render(
      <Calendar
        mode="single"
        today={new Date(2026, 8, 15)}
        classNames={{ today: 'app-today' }}
        selected={new Date(2026, 8, 20)}
        defaultMonth={new Date(2026, 8, 1)}
      />
    );
    const today = dayButton(screen.container, '2026-09-15');
    const selected = dayButton(screen.container, '2026-09-20');
    const todayRect = today.getBoundingClientRect();
    const selectedRect = selected.getBoundingClientRect();
    expect(todayRect.width).toBe(selectedRect.width);
    expect(todayRect.height).toBe(selectedRect.height);
    expect(getComputedStyle(today).borderRadius).toBe(getComputedStyle(selected).borderRadius);
  });

  it('renders a 24px day button centered in a 32px cell', async () => {
    const screen = await render(<Calendar mode="single" defaultMonth={new Date(2026, 8, 1)} />);
    const cell = dayCell(screen.container, '2026-09-15');
    const button = dayButton(screen.container, '2026-09-15');
    expect(cell.getBoundingClientRect().width).toBeCloseTo(32, 0);
    expect(button.getBoundingClientRect().width).toBeCloseTo(24, 0);
  });

  it('positions month navigation on the caption row, previous at the left and next at the right', async () => {
    const screen = await render(<Calendar mode="single" defaultMonth={new Date(2026, 8, 1)} />);
    const previous = screen.getByRole('button', { name: 'Go to the Previous Month' }).element() as HTMLElement;
    const next = screen.getByRole('button', { name: 'Go to the Next Month' }).element() as HTMLElement;
    const caption = screen.container.querySelector('[role="status"]') as HTMLElement;
    const previousRect = previous.getBoundingClientRect();
    const nextRect = next.getBoundingClientRect();
    const captionRect = caption.getBoundingClientRect();
    expect(Math.abs(previousRect.top - captionRect.top)).toBeLessThanOrEqual(5);
    expect(Math.abs(nextRect.top - captionRect.top)).toBeLessThanOrEqual(5);
    expect(previousRect.right).toBeLessThanOrEqual(captionRect.left);
    expect(nextRect.left).toBeGreaterThanOrEqual(captionRect.right);
  });

  it('aligns day columns with the weekday header, both with and without outside days', async () => {
    for (const showOutsideDays of [false, true]) {
      const screen = await render(
        <Calendar mode="single" defaultMonth={new Date(2026, 3, 1)} showOutsideDays={showOutsideDays} />
      );
      const weColumn = headerCell(screen.container, 'We');
      const thColumn = headerCell(screen.container, 'Th');
      const cell1 = dayCell(screen.container, '2026-04-01');
      const cell30 = dayCell(screen.container, '2026-04-30');
      expect(Math.abs(cell1.getBoundingClientRect().left - weColumn.getBoundingClientRect().left)).toBeLessThanOrEqual(
        1
      );
      expect(Math.abs(cell30.getBoundingClientRect().left - thColumn.getBoundingClientRect().left)).toBeLessThanOrEqual(
        1
      );
      await screen.unmount();
    }
  });

  /** A small, seedable PRNG so a fuzz failure can be reproduced from the seed printed in its assertion message. */
  function mulberry32(seed: number) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function FuzzCalendar({
    year,
    month,
    showOutsideDays,
    locale,
  }: {
    year: number;
    month: number;
    showOutsideDays: boolean;
    locale: 'en-US' | 'zh-CN';
  }) {
    return (
      <ConfigProvider locale={locale}>
        <Calendar mode="single" month={new Date(year, month, 1)} showOutsideDays={showOutsideDays} />
      </ConfigProvider>
    );
  }

  it('aligns every day of a random month with its weekday column across 128 fuzz rounds', async () => {
    const seed = Date.now();
    const random = mulberry32(seed);
    const rounds = 128;
    const start = performance.now();

    const first = { year: 2026, month: 0, showOutsideDays: false, locale: 'en-US' as const };
    const screen = await render(<FuzzCalendar {...first} />);

    for (let round = 0; round < rounds; round++) {
      const year = 1900 + Math.floor(random() * 201);
      const month = Math.floor(random() * 12);
      const showOutsideDays = random() < 0.5;
      const locale: 'en-US' | 'zh-CN' = random() < 0.5 ? 'en-US' : 'zh-CN';
      const weekStartsOn = locale === 'zh-CN' ? 1 : 0;
      const context = `seed=${seed} round=${round} year=${year} month=${month} showOutsideDays=${showOutsideDays} locale=${locale}`;

      await screen.rerender(
        <FuzzCalendar year={year} month={month} showOutsideDays={showOutsideDays} locale={locale} />
      );

      const headerCells = Array.from(screen.container.querySelectorAll('thead th')) as HTMLElement[];
      expect(headerCells, context).toHaveLength(7);
      const headerLefts = headerCells.map((cell) => cell.getBoundingClientRect().left);

      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const firstDayOfWeek = new Date(year, month, 1).getDay();
      const leadingBlanks = (firstDayOfWeek - weekStartsOn + 7) % 7;
      const expectedWeeks = Math.ceil((leadingBlanks + daysInMonth) / 7);
      const weekRows = screen.container.querySelectorAll('tbody tr');
      expect(weekRows.length, context).toBe(expectedWeeks);

      for (let day = 1; day <= daysInMonth; day++) {
        const dayOfWeek = new Date(year, month, day).getDay();
        const columnIndex = (dayOfWeek - weekStartsOn + 7) % 7;
        const isoDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const cell = dayCell(screen.container, isoDate);
        const left = cell.getBoundingClientRect().left;
        expect(
          Math.abs(left - headerLefts[columnIndex]),
          `${context} day=${day} columnIndex=${columnIndex}`
        ).toBeLessThanOrEqual(1);
      }
    }

    const durationMs = performance.now() - start;
    if (durationMs > 30000)
      console.warn(`Calendar fuzz test took ${durationMs.toFixed(0)}ms for ${rounds} rounds (seed=${seed}).`);
  });

  it('moves DOM focus with the keyboard: ArrowRight advances days and PageDown moves to the next month', async () => {
    const screen = await render(<Calendar mode="single" defaultMonth={new Date(2026, 8, 1)} />);
    dayButton(screen.container, '2026-09-15').focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect((document.activeElement as HTMLElement).getAttribute('data-day')).toBe('2026-09-17');
    await userEvent.keyboard('{PageDown}');
    await expect.poll(() => screen.container.textContent).toContain('October 2026');
  });

  function RerenderWrapper({ tick }: { tick: number }) {
    return (
      <>
        <div data-testid="tick">{tick}</div>
        <Calendar mode="single" defaultMonth={new Date(2026, 8, 1)} />
      </>
    );
  }

  it('keeps DOM focus on the same day button across a parent re-render', async () => {
    const screen = await render(<RerenderWrapper tick={0} />);
    const button = dayButton(screen.container, '2026-09-15');
    button.focus();
    expect(document.activeElement).toBe(button);
    await screen.rerender(<RerenderWrapper tick={1} />);
    expect(document.activeElement).toBe(button);
    expect(dayButton(screen.container, '2026-09-15')).toBe(button);
  });

  it('ISOWeek range band starts each row on Monday', async () => {
    const screen = await render(
      <Calendar
        mode="range"
        ISOWeek
        defaultMonth={new Date(2026, 8, 1)}
        selected={{ from: new Date(2026, 8, 1), to: new Date(2026, 8, 21) }}
      />
    );
    // 2026-09-07 is a Monday; ISOWeek rows start there instead of Sunday 2026-09-06.
    expect(dayCell(screen.container, '2026-09-07').hasAttribute('data-row-start')).toBe(true);
    expect(dayCell(screen.container, '2026-09-06').hasAttribute('data-row-start')).toBe(false);
  });

  it('classNames.day merges an added class without losing the fixed cell size', async () => {
    const screen = await render(
      <Calendar mode="single" defaultMonth={new Date(2026, 8, 1)} classNames={{ day: 'custom-day-class' }} />
    );
    const cell = dayCell(screen.container, '2026-09-15');
    expect(cell.className).toContain('custom-day-class');
    expect(cell.getBoundingClientRect().width).toBeCloseTo(32, 0);
  });
});
