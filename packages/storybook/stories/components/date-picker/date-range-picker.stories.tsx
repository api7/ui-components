import { type DateRange, DateRangePicker, type DateRangePickerProps, type DateRangePreset } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { expect, fn, within } from 'storybook/test';

const hoursAgo = (hours: number): DateRange => {
  const to = new Date();
  return { from: new Date(to.getTime() - hours * 60 * 60 * 1000), to };
};

/** What the Controls panel edits. A real preset carries a `getRange` function, which JSON cannot hold. */
interface PresetExample {
  label: string;
  hours: number;
}

const presetExamples: PresetExample[] = [
  { label: 'Last 1 hour', hours: 1 },
  { label: 'Last 12 hours', hours: 12 },
  { label: 'Last 1 day', hours: 24 },
  { label: 'Last 7 days', hours: 24 * 7 },
  { label: 'Last 30 days', hours: 24 * 30 },
];

const toPresets = (examples: PresetExample[]): DateRangePreset[] =>
  examples.map(({ label, hours }) => ({ label, getRange: () => hoursAgo(hours) }));

type PlaygroundArgs = Omit<DateRangePickerProps, 'presets'> & { presets: PresetExample[] };

const meta = {
  title: 'DateRangePicker',
  // The component is only read for the props table; the render below adapts `presets` to its real type.
  component: DateRangePicker as unknown as ComponentType<PlaygroundArgs>,
  render: ({ presets, ...args }) => <DateRangePicker {...args} presets={toPresets(presets)} />,
  args: {
    showTime: false,
    disabled: false,
    presets: presetExamples,
    onValueChange: fn(),
    calendarProps: { defaultMonth: new Date(2026, 8, 1) },
  },
  argTypes: {
    value: { control: false, description: 'Controlled selected range.' },
    defaultValue: { control: false, description: 'Initial selected range when uncontrolled.' },
    onValueChange: { control: false, description: 'Called with the new range, or undefined when cleared.' },
    showTime: {
      control: 'boolean',
      description: 'Adds start/end time inputs and switches the display to include HH:mm:ss.',
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the trigger, so the calendar and the presets cannot be opened.',
    },
    presets: {
      control: 'object',
      description:
        'Ranges listed beside the calendar. In code each item is `{ label: string; getRange: () => DateRange }`, called when the item is chosen. Here a function cannot be typed into the panel, so each item is `{ "label": "...", "hours": n }` and the range is the last n hours. Edit, add or remove items, or set `[]` for none.',
      table: { type: { summary: 'DateRangePreset[]' } },
    },
    placeholder: { control: 'text', description: 'Overrides the messages.datePicker.rangePlaceholder text.' },
    formatDate: {
      control: false,
      description: 'Overrides the default locale-independent YYYY-MM-DD[ HH:mm:ss] format.',
    },
    calendarProps: { control: false, description: 'Extra props forwarded to the underlying range Calendar.' },
  },
} satisfies Meta<PlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap gap-8 p-6">
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Placeholder</p>
        <DateRangePicker calendarProps={{ defaultMonth: new Date(2026, 8, 1) }} />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Preselected</p>
        <DateRangePicker
          defaultValue={{ from: new Date(2026, 8, 10), to: new Date(2026, 8, 20) }}
          calendarProps={{ defaultMonth: new Date(2026, 8, 1) }}
        />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Presets</p>
        <DateRangePicker presets={toPresets(presetExamples)} calendarProps={{ defaultMonth: new Date(2026, 8, 1) }} />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">With time</p>
        <DateRangePicker
          showTime
          defaultValue={{ from: new Date(2026, 8, 10, 9, 0, 0), to: new Date(2026, 8, 20, 18, 0, 0) }}
          calendarProps={{ defaultMonth: new Date(2026, 8, 1) }}
        />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Disabled</p>
        <DateRangePicker
          presets={toPresets(presetExamples)}
          disabled
          defaultValue={{ from: new Date(2026, 8, 10), to: new Date(2026, 8, 20) }}
          calendarProps={{ defaultMonth: new Date(2026, 8, 1) }}
        />
      </div>
    </div>
  ),
};

const onInteractionChange = fn();

export const Interactions: Story = {
  render: () => (
    <DateRangePicker
      presets={toPresets(presetExamples)}
      calendarProps={{ defaultMonth: new Date(2026, 8, 1) }}
      onValueChange={onInteractionChange}
    />
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Pick a date range' }));
    await userEvent.click(await body.findByRole('button', { name: 'Last 7 days' }));
    await expect(onInteractionChange).toHaveBeenCalled();
    // Choosing a preset applies the range and closes the popover.
    await expect(body.queryByRole('button', { name: 'Last 7 days' })).not.toBeInTheDocument();
  },
};
