import { DatePicker, DateRangePicker, type DateRangePreset } from './date-picker';
import { Field, FieldLabel } from '@/components/field/field';
import { ConfigProvider } from '@/config/config-provider';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

const SEPTEMBER_2026 = new Date(2026, 8, 1);

function hoursAgo(hours: number): DateRange {
  const to = new Date();
  return { from: new Date(to.getTime() - hours * 60 * 60 * 1000), to };
}

const PRESETS: DateRangePreset[] = [
  { label: 'Last 1 hour', getRange: () => hoursAgo(1) },
  { label: 'Last 12 hours', getRange: () => hoursAgo(12) },
  { label: 'Last 7 days', getRange: () => hoursAgo(24 * 7) },
];

function dayButton(isoDate: string): HTMLElement {
  const element = document.querySelector(`button[data-day="${isoDate}"]`);
  if (!element) throw new Error(`Expected a day button for ${isoDate}`);
  return element as HTMLElement;
}

/** The picker trigger is the button that opens the popover; calendar and preset buttons are excluded. */
function triggerOf(container: HTMLElement): HTMLElement {
  const element = container.querySelector('button[aria-haspopup]');
  if (!element) throw new Error('Expected a picker trigger');
  return element as HTMLElement;
}

async function openPopover(trigger: HTMLElement) {
  await userEvent.click(trigger);
  await expect
    .poll(() => document.querySelector('[data-slot="date-picker-content"], [data-slot="date-range-picker-content"]'))
    .toBeTruthy();
}

async function closedPopover() {
  await expect
    .poll(() => document.querySelector('[data-slot="date-picker-content"], [data-slot="date-range-picker-content"]'))
    .toBeNull();
}

describe('DatePicker', () => {
  it('opens on the month of the selected value', async () => {
    const screen = await render(<DatePicker defaultValue={new Date(2025, 0, 20)} />);
    await openPopover(triggerOf(screen.container));
    await expect.poll(() => document.querySelector('button[data-day="2025-01-20"]')).toBeTruthy();
  });

  it('keeps the current time when the time input is cleared', async () => {
    const onValueChange = vi.fn();
    const screen = await render(
      <DatePicker
        showTime
        defaultValue={new Date(2026, 8, 15, 10, 30, 0)}
        calendarProps={{ defaultMonth: SEPTEMBER_2026 }}
        onValueChange={onValueChange}
      />
    );
    const trigger = triggerOf(screen.container);
    await openPopover(trigger);
    await page.getByLabelText('Time').fill('');
    await expect.element(trigger).toHaveTextContent('2026-09-15 10:30:00');
    for (const [value] of onValueChange.mock.calls) {
      expect(Number.isNaN((value as Date).getTime())).toBe(false);
    }
  });

  it('shows the picked date on the trigger and reports it at local midnight', async () => {
    const onValueChange = vi.fn();
    const screen = await render(
      <DatePicker calendarProps={{ defaultMonth: SEPTEMBER_2026 }} onValueChange={onValueChange} />
    );
    const trigger = triggerOf(screen.container);
    await openPopover(trigger);
    await userEvent.click(dayButton('2026-09-15'));

    await expect.element(trigger).toHaveTextContent('2026-09-15');
    expect(onValueChange).toHaveBeenCalledTimes(1);
    const picked = onValueChange.mock.calls[0][0] as Date;
    expect(picked.getFullYear()).toBe(2026);
    expect(picked.getMonth()).toBe(8);
    expect(picked.getDate()).toBe(15);
    expect(picked.getHours()).toBe(0);
    expect(picked.getMinutes()).toBe(0);
    expect(picked.getSeconds()).toBe(0);
  });

  it('showTime: changing the time keeps the date, and picking a date keeps the time', async () => {
    const onValueChange = vi.fn();
    const screen = await render(
      <DatePicker
        showTime
        defaultValue={new Date(2026, 8, 15, 10, 30, 0)}
        calendarProps={{ defaultMonth: SEPTEMBER_2026 }}
        onValueChange={onValueChange}
      />
    );
    const trigger = triggerOf(screen.container);
    await expect.element(trigger).toHaveTextContent('2026-09-15 10:30:00');
    await openPopover(trigger);

    const timeInput = page.getByLabelText('Time');
    await expect.element(timeInput).toHaveValue('10:30:00');
    await timeInput.fill('11:45:12');
    await expect.element(trigger).toHaveTextContent('2026-09-15 11:45:12');
    let last = onValueChange.mock.calls.at(-1)?.[0] as Date;
    expect(last.getDate()).toBe(15);
    expect(last.getHours()).toBe(11);
    expect(last.getMinutes()).toBe(45);
    expect(last.getSeconds()).toBe(12);

    await userEvent.click(dayButton('2026-09-20'));
    await expect.element(trigger).toHaveTextContent('2026-09-20 11:45:12');
    last = onValueChange.mock.calls.at(-1)?.[0] as Date;
    expect(last.getDate()).toBe(20);
    expect(last.getHours()).toBe(11);
    expect(last.getMinutes()).toBe(45);
    expect(last.getSeconds()).toBe(12);
  });

  it('is controlled: internal date picks are ignored until the parent passes a new value', async () => {
    const onValueChange = vi.fn();
    const screen = await render(
      <DatePicker
        value={new Date(2026, 8, 10)}
        calendarProps={{ defaultMonth: SEPTEMBER_2026 }}
        onValueChange={onValueChange}
      />
    );
    const trigger = triggerOf(screen.container);
    await expect.element(trigger).toHaveTextContent('2026-09-10');
    await openPopover(trigger);
    await userEvent.click(dayButton('2026-09-15'));

    expect(onValueChange).toHaveBeenCalledTimes(1);
    await expect.element(trigger).toHaveTextContent('2026-09-10');
  });

  it('renders uncontrolled by default: a pick updates the trigger without a value prop', async () => {
    const screen = await render(<DatePicker calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />);
    const trigger = triggerOf(screen.container);
    await openPopover(trigger);
    await userEvent.click(dayButton('2026-09-18'));
    await expect.element(trigger).toHaveTextContent('2026-09-18');
  });

  it('is named by the FieldLabel followed by its visible text', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>Start date</FieldLabel>
        <DatePicker calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />
      </Field>
    );
    await expect
      .element(screen.getByRole('button', { name: 'Start date Pick a date', exact: true }))
      .toBeInTheDocument();
    await screen.rerender(
      <Field>
        <FieldLabel>Start date</FieldLabel>
        <DatePicker value={new Date(2026, 8, 15)} calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />
      </Field>
    );
    await expect
      .element(screen.getByRole('button', { name: 'Start date 2026-09-15', exact: true }))
      .toBeInTheDocument();
  });

  it('disabled blocks the trigger', async () => {
    const screen = await render(<DatePicker disabled calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />);
    await expect.element(triggerOf(screen.container)).toBeDisabled();
  });

  it('shows the zh-CN placeholder', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <DatePicker calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />
      </ConfigProvider>
    );
    await expect.element(screen.getByRole('button', { name: '选择日期' })).toBeInTheDocument();
  });

  it('is controlled from a value that starts undefined: resetting to undefined shows the placeholder again', async () => {
    function ControlledFromUndefined() {
      const [value, setValue] = useState<Date | undefined>(undefined);
      return (
        <>
          <DatePicker value={value} onValueChange={setValue} calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />
          <button type="button" onClick={() => setValue(undefined)}>
            Clear
          </button>
        </>
      );
    }
    const screen = await render(<ControlledFromUndefined />);
    const trigger = triggerOf(screen.container);
    await expect.element(trigger).toHaveTextContent('Pick a date');
    await openPopover(trigger);
    await userEvent.click(dayButton('2026-09-15'));
    await expect.element(trigger).toHaveTextContent('2026-09-15');
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    await expect.element(trigger).toHaveTextContent('Pick a date');
  });
});

describe('DateRangePicker', () => {
  it('opens on the month of the range start', async () => {
    const screen = await render(
      <DateRangePicker defaultValue={{ from: new Date(2025, 0, 20), to: new Date(2025, 1, 3) }} />
    );
    await openPopover(triggerOf(screen.container));
    await expect.poll(() => document.querySelector('button[data-day="2025-01-20"]')).toBeTruthy();
  });

  it('names the preset group and releases a pressed preset when the parent changes the value', async () => {
    function ParentControlled() {
      const [value, setValue] = useState<DateRange | undefined>();
      return (
        <>
          <DateRangePicker presets={PRESETS} value={value} onValueChange={setValue} />
          <button type="button" onClick={() => setValue({ from: new Date(2026, 0, 1), to: new Date(2026, 0, 2) })}>
            Reset to January
          </button>
        </>
      );
    }
    const screen = await render(<ParentControlled />);
    const trigger = triggerOf(screen.container);
    await openPopover(trigger);
    await expect.element(page.getByRole('group', { name: 'Quick ranges' })).toBeInTheDocument();
    await userEvent.click(page.getByRole('button', { name: 'Last 7 days' }));
    await closedPopover();
    await openPopover(trigger);
    await expect.element(page.getByRole('button', { name: 'Last 7 days' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{Escape}');
    await closedPopover();
    await userEvent.click(screen.getByRole('button', { name: 'Reset to January' }));
    await openPopover(trigger);
    await expect.element(page.getByRole('button', { name: 'Last 7 days' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('keeps the presets inside the popover, listed before the calendar', async () => {
    const screen = await render(<DateRangePicker presets={PRESETS} calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />);
    expect(screen.container.querySelector('[data-slot="date-range-picker-presets"]')).toBeNull();
    await openPopover(triggerOf(screen.container));
    const content = document.querySelector('[data-slot="date-range-picker-content"]') as HTMLElement;
    const presets = content.querySelector('[data-slot="date-range-picker-presets"]') as HTMLElement;
    expect(presets).toBeTruthy();
    expect(presets.compareDocumentPosition(content.querySelector('[data-slot="calendar"]') as HTMLElement)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
  });

  it('shows the picked range joined with " ~ "', async () => {
    const onValueChange = vi.fn();
    const screen = await render(
      <DateRangePicker calendarProps={{ defaultMonth: SEPTEMBER_2026 }} onValueChange={onValueChange} />
    );
    const trigger = triggerOf(screen.container);
    await openPopover(trigger);
    await userEvent.click(dayButton('2026-09-10'));
    await userEvent.click(dayButton('2026-09-20'));

    await expect.element(trigger).toHaveTextContent('2026-09-10 ~ 2026-09-20');
    const range = onValueChange.mock.calls.at(-1)?.[0] as DateRange;
    expect(range.from?.getDate()).toBe(10);
    expect(range.to?.getDate()).toBe(20);
  });

  it('showTime: start/end time inputs are named and edit their own side only', async () => {
    const onValueChange = vi.fn();
    const screen = await render(
      <DateRangePicker
        showTime
        defaultValue={{ from: new Date(2026, 8, 10, 1, 0, 0), to: new Date(2026, 8, 20, 2, 0, 0) }}
        calendarProps={{ defaultMonth: SEPTEMBER_2026 }}
        onValueChange={onValueChange}
      />
    );
    const trigger = triggerOf(screen.container);
    await openPopover(trigger);

    await page.getByLabelText('Start time').fill('03:15:00');
    const range = onValueChange.mock.calls.at(-1)?.[0] as DateRange;
    expect(range.from?.getHours()).toBe(3);
    expect(range.from?.getDate()).toBe(10);
    expect(range.to?.getHours()).toBe(2);

    await page.getByLabelText('End time').fill('04:20:00');
    const range2 = onValueChange.mock.calls.at(-1)?.[0] as DateRange;
    expect(range2.to?.getHours()).toBe(4);
    expect(range2.to?.getDate()).toBe(20);
    expect(range2.from?.getHours()).toBe(3);
  });

  it('is named by the FieldLabel followed by its visible text', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>Window</FieldLabel>
        <DateRangePicker calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />
      </Field>
    );
    await expect
      .element(screen.getByRole('button', { name: 'Window Pick a date range', exact: true }))
      .toBeInTheDocument();
  });

  it('disabled blocks the trigger, so the presets cannot be reached', async () => {
    const screen = await render(
      <DateRangePicker presets={PRESETS} disabled calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />
    );
    await expect.element(screen.getByRole('button', { name: 'Pick a date range' })).toBeDisabled();
    expect(document.querySelector('[data-slot="date-range-picker-presets"]')).toBeNull();
  });

  it('clicking a preset sets a fresh range, closes the popover, marks it pressed, and clears on manual selection', async () => {
    const onValueChange = vi.fn();
    const screen = await render(
      <DateRangePicker
        presets={PRESETS}
        calendarProps={{ defaultMonth: SEPTEMBER_2026 }}
        onValueChange={onValueChange}
      />
    );
    const trigger = triggerOf(screen.container);
    await openPopover(trigger);
    await userEvent.click(page.getByRole('button', { name: 'Last 7 days' }));
    await closedPopover();

    const firstRange = onValueChange.mock.calls.at(-1)?.[0] as DateRange;
    const diffMs = (firstRange.to as Date).getTime() - (firstRange.from as Date).getTime();
    expect(Math.abs(diffMs - 7 * 24 * 60 * 60 * 1000)).toBeLessThan(5000);
    expect(Math.abs(Date.now() - (firstRange.to as Date).getTime())).toBeLessThan(5000);

    // Choosing the same preset again later recomputes "now" rather than replaying the first click's range.
    await openPopover(trigger);
    await expect.element(page.getByRole('button', { name: 'Last 7 days' })).toHaveAttribute('aria-pressed', 'true');
    await expect.element(page.getByRole('button', { name: 'Last 1 hour' })).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(page.getByRole('button', { name: 'Last 7 days' }));
    await closedPopover();
    const secondRange = onValueChange.mock.calls.at(-1)?.[0] as DateRange;
    expect((secondRange.to as Date).getTime()).toBeGreaterThan((firstRange.to as Date).getTime());

    await openPopover(trigger);
    await userEvent.click(dayButton('2026-09-10'));
    await expect.element(page.getByRole('button', { name: 'Last 7 days' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('accepts custom presets in place of the built-in list', async () => {
    const custom: DateRangePreset[] = [
      { label: 'Today only', getRange: () => ({ from: new Date(2026, 8, 27), to: new Date(2026, 8, 27) }) },
    ];
    const screen = await render(<DateRangePicker presets={custom} calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />);
    await openPopover(triggerOf(screen.container));
    await expect.element(page.getByRole('button', { name: 'Today only' })).toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Last 1 hour' })).not.toBeInTheDocument();
  });

  it('is controlled: internal range picks are ignored until the parent passes a new value', async () => {
    function ControlledRangePicker() {
      const [value, setValue] = useState<DateRange | undefined>({
        from: new Date(2026, 8, 5),
        to: new Date(2026, 8, 6),
      });
      return (
        <>
          <DateRangePicker value={value} calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />
          <button type="button" onClick={() => setValue({ from: new Date(2026, 8, 12), to: new Date(2026, 8, 14) })}>
            Apply
          </button>
        </>
      );
    }
    const screen = await render(<ControlledRangePicker />);
    const trigger = screen.getByRole('button', { name: /2026-09-05/ });
    await openPopover(trigger.element() as HTMLElement);
    await userEvent.click(dayButton('2026-09-10'));
    await expect.element(trigger).toHaveTextContent('2026-09-05 ~ 2026-09-06');

    // Close the popover first, as a user would, before using the rest of the page.
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await expect
      .element(screen.getByRole('button', { name: /2026-09-12/ }))
      .toHaveTextContent('2026-09-12 ~ 2026-09-14');
  });

  it('a manual pick after the "Last 7 days" preset (no showTime) starts fresh at local midnight, never inverted', async () => {
    const onValueChange = vi.fn();
    const screen = await render(
      <DateRangePicker
        presets={PRESETS}
        calendarProps={{ defaultMonth: SEPTEMBER_2026 }}
        onValueChange={onValueChange}
      />
    );
    const trigger = triggerOf(screen.container);
    await openPopover(trigger);
    await userEvent.click(page.getByRole('button', { name: 'Last 7 days' }));
    await closedPopover();
    await openPopover(trigger);
    await userEvent.click(dayButton('2026-09-15'));
    await userEvent.click(dayButton('2026-09-15'));
    const range = onValueChange.mock.calls.at(-1)?.[0] as DateRange;
    expect((range.from as Date).getHours()).toBe(0);
    expect((range.from as Date).getMinutes()).toBe(0);
    expect((range.to as Date).getHours()).toBe(0);
    expect((range.to as Date).getMinutes()).toBe(0);
    expect((range.from as Date).getTime()).toBeLessThanOrEqual((range.to as Date).getTime());
  });

  it('reports the close to onOpenChange when choosing a preset closes the popover', async () => {
    const onOpenChange = vi.fn();
    const screen = await render(
      <DateRangePicker presets={PRESETS} calendarProps={{ defaultMonth: SEPTEMBER_2026 }} onOpenChange={onOpenChange} />
    );
    await openPopover(triggerOf(screen.container));
    await userEvent.click(page.getByRole('button', { name: 'Last 7 days' }));
    await closedPopover();
    expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true, false]);
  });

  it('presses only the chosen preset when two presets share a label', async () => {
    const twins: DateRangePreset[] = [
      { label: 'Same', getRange: () => ({ from: new Date(2026, 8, 1), to: new Date(2026, 8, 2) }) },
      { label: 'Same', getRange: () => ({ from: new Date(2026, 8, 1), to: new Date(2026, 8, 2) }) },
    ];
    const screen = await render(<DateRangePicker presets={twins} calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />);
    const trigger = triggerOf(screen.container);
    await openPopover(trigger);
    await userEvent.click(page.getByRole('button', { name: 'Same' }).nth(1));
    await closedPopover();
    await openPopover(trigger);
    await expect.element(page.getByRole('button', { name: 'Same' }).nth(0)).toHaveAttribute('aria-pressed', 'false');
    await expect.element(page.getByRole('button', { name: 'Same' }).nth(1)).toHaveAttribute('aria-pressed', 'true');
  });

  it('presses no preset after the parent reorders the presets, never a different one', async () => {
    const A: DateRangePreset = {
      label: 'Alpha',
      getRange: () => ({ from: new Date(2026, 8, 1), to: new Date(2026, 8, 2) }),
    };
    const B: DateRangePreset = {
      label: 'Beta',
      getRange: () => ({ from: new Date(2026, 8, 3), to: new Date(2026, 8, 4) }),
    };
    function Reorderable() {
      const [list, setList] = useState([A, B]);
      return (
        <>
          <DateRangePicker presets={list} calendarProps={{ defaultMonth: SEPTEMBER_2026 }} />
          <button type="button" onClick={() => setList([B, A])}>
            Reverse
          </button>
        </>
      );
    }
    const screen = await render(<Reorderable />);
    const trigger = triggerOf(screen.container);
    await openPopover(trigger);
    await userEvent.click(page.getByRole('button', { name: 'Alpha' }));
    await closedPopover();
    await userEvent.click(screen.getByRole('button', { name: 'Reverse' }));
    await openPopover(trigger);
    await expect.element(page.getByRole('button', { name: 'Alpha' })).toHaveAttribute('aria-pressed', 'false');
    await expect.element(page.getByRole('button', { name: 'Beta' })).toHaveAttribute('aria-pressed', 'false');
  });
});
