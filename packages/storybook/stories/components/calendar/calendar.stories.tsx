import { Calendar, type CalendarProps } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { expect, fn } from 'storybook/test';

type DateArg = Date | number | undefined;

/** Storybook's date control yields timestamps; DayPicker expects Date objects. */
function toDate(value: DateArg) {
  return typeof value === 'number' ? new Date(value) : value;
}

/** Holds the selection so the Playground stays interactive while `onSelect` still reports to Actions. */
function PlaygroundCalendar(args: CalendarProps) {
  const { defaultMonth, startMonth, endMonth, today, timeZone, onSelect, ...rest } = args as CalendarProps & {
    defaultMonth?: DateArg;
    startMonth?: DateArg;
    endMonth?: DateArg;
    today?: DateArg;
    onSelect?: (value: unknown) => void;
  };
  const [selected, setSelected] = useState<unknown>();
  // Reset the selection when the mode changes, since each mode expects a different value shape.
  useEffect(() => setSelected(undefined), [rest.mode]);
  const calendarProps = {
    ...rest,
    selected,
    onSelect: (value: unknown) => {
      setSelected(value);
      onSelect?.(value);
    },
    defaultMonth: toDate(defaultMonth),
    startMonth: toDate(startMonth),
    endMonth: toDate(endMonth),
    today: toDate(today),
    timeZone: timeZone || undefined,
  } as CalendarProps;
  return <Calendar {...calendarProps} />;
}

const meta = {
  title: 'Calendar',
  component: Calendar,
  render: (args) => <PlaygroundCalendar {...args} />,
  args: {
    mode: 'single',
    required: false,
    numberOfMonths: 1,
    captionLayout: 'label',
    navLayout: 'around',
    hideNavigation: false,
    disableNavigation: false,
    pagedNavigation: false,
    reverseMonths: false,
    showOutsideDays: false,
    fixedWeeks: false,
    showWeekNumber: false,
    hideWeekdays: false,
    ISOWeek: false,
    timeZone: '',
    dir: 'ltr',
    defaultMonth: new Date(2026, 8, 1),
    onSelect: fn(),
    onMonthChange: fn(),
  },
  argTypes: {
    mode: {
      control: 'radio',
      options: ['single', 'multiple', 'range'],
      description: 'Selection mode: one date, several dates, or a from/to range.',
    },
    required: {
      control: 'boolean',
      description: 'Prevents clearing the selection by clicking the selected day again.',
    },
    selected: {
      control: false,
      description: 'Controlled selection: a Date, Date[] or { from, to } depending on mode.',
    },
    onSelect: { control: false, description: 'Called with the new selection when the user picks a day.' },
    numberOfMonths: {
      control: { type: 'number', min: 1, max: 3 },
      description: 'How many months to show side by side.',
    },
    captionLayout: {
      control: 'radio',
      options: ['label', 'dropdown', 'dropdown-months', 'dropdown-years'],
      description: 'Month caption as plain text or as month and/or year dropdowns.',
    },
    navLayout: {
      control: 'radio',
      options: ['around', 'after'],
      description: 'Place the previous/next buttons around the caption (default) or after it.',
    },
    hideNavigation: { control: 'boolean', description: 'Hides the previous/next month buttons.' },
    disableNavigation: { control: 'boolean', description: 'Keeps the buttons but prevents changing month.' },
    pagedNavigation: { control: 'boolean', description: 'With several months, move by all visible months at once.' },
    reverseMonths: { control: 'boolean', description: 'Render several months in reverse order.' },
    showOutsideDays: { control: 'boolean', description: 'Show days of the previous and next month in the grid.' },
    fixedWeeks: { control: 'boolean', description: 'Always render six week rows so the height never changes.' },
    showWeekNumber: { control: 'boolean', description: 'Adds a week number column.' },
    hideWeekdays: { control: 'boolean', description: 'Hides the weekday header row.' },
    weekStartsOn: {
      control: 'select',
      options: [undefined, 0, 1, 2, 3, 4, 5, 6],
      description: 'First day of the week (0 is Sunday). Defaults to the locale (Sunday for en-US, Monday for zh-CN).',
    },
    ISOWeek: { control: 'boolean', description: 'Use ISO weeks: Monday first and ISO week numbers.' },
    defaultMonth: { control: 'date', description: 'Month shown first when uncontrolled.' },
    month: { control: false, description: 'Controlled displayed month; pair with onMonthChange.' },
    onMonthChange: { control: false, description: 'Called when the displayed month changes.' },
    startMonth: { control: 'date', description: 'Earliest month the user can navigate to.' },
    endMonth: { control: 'date', description: 'Latest month the user can navigate to.' },
    today: {
      control: 'date',
      description:
        'Overrides which day counts as today. Today is not highlighted unless classNames.today is set (see Variants).',
    },
    timeZone: {
      control: 'select',
      options: ['', 'UTC', 'Asia/Shanghai', 'America/New_York'],
      description: 'IANA time zone used to compute today and day boundaries. Empty uses the browser zone.',
    },
    disabled: {
      control: false,
      description: 'Days that cannot be selected: a Date, a range, { before }, { after }, { dayOfWeek } or a function.',
    },
    min: { control: { type: 'number', min: 0 }, description: 'Range mode: minimum number of nights in a range.' },
    max: { control: { type: 'number', min: 0 }, description: 'Range mode: maximum number of nights in a range.' },
    excludeDisabled: { control: 'boolean', description: 'Range mode: a range may not contain disabled days.' },
    resetOnSelect: {
      control: 'boolean',
      description: 'Range mode: a click after a complete range starts a new one. On by default in this library.',
    },
    locale: { control: false, description: 'react-day-picker locale; defaults to ConfigProvider (enUS or zhCN).' },
    classNames: {
      control: false,
      description:
        "Per-part and per-state classes appended to the defaults. Use the app's own class for states without a default look, such as today (see Variants); the library's state looks cannot be replaced.",
    },
    dir: { control: 'radio', options: ['ltr', 'rtl'], description: 'Text direction.' },
  },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Each nav needs a distinct accessible name; several calendars on one page would otherwise share the default "Navigation bar" landmark label. */
function navLabel(name: string) {
  return { labelNav: () => `${name} navigation` };
}

export const Variants: Story = {
  parameters: {
    controls: { disable: true },
  },
  render: () => (
    <div className="flex flex-wrap gap-8 p-6">
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Single</p>
        <Calendar
          mode="single"
          defaultMonth={new Date(2026, 8, 1)}
          selected={new Date(2026, 8, 15)}
          labels={navLabel('Single')}
        />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Range</p>
        <Calendar
          mode="range"
          numberOfMonths={2}
          defaultMonth={new Date(2026, 8, 1)}
          selected={{ from: new Date(2026, 8, 10), to: new Date(2026, 8, 20) }}
          labels={navLabel('Range')}
        />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Month/year dropdown</p>
        <Calendar
          mode="single"
          captionLayout="dropdown"
          defaultMonth={new Date(2026, 8, 1)}
          labels={navLabel('Dropdown')}
        />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Disabled dates</p>
        <Calendar
          mode="single"
          defaultMonth={new Date(2026, 8, 1)}
          disabled={{ before: new Date(2026, 8, 15) }}
          labels={navLabel('Disabled dates')}
        />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Week numbers</p>
        <Calendar mode="single" showWeekNumber defaultMonth={new Date(2026, 8, 1)} labels={navLabel('Week numbers')} />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Today highlighted (opt in)</p>
        <Calendar
          mode="single"
          today={new Date(2026, 8, 27)}
          classNames={{ today: '[&>button]:border [&>button]:border-primary' }}
          defaultMonth={new Date(2026, 8, 1)}
          labels={navLabel('Today highlighted')}
        />
      </div>
    </div>
  ),
};

const onInteractionSelect = fn();

export const Interactions: Story = {
  render: () => <Calendar mode="single" defaultMonth={new Date(2026, 8, 1)} onSelect={onInteractionSelect} />,
  play: async ({ canvasElement, userEvent }) => {
    const day = canvasElement.querySelector('button[data-day="2026-09-15"]');
    if (!day) throw new Error('Expected a day button for 2026-09-15');
    await userEvent.click(day);
    await expect(onInteractionSelect).toHaveBeenCalled();
  },
};
