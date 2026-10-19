import { DateRangePicker } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

const meta = {
  title: 'DateRangePicker',
  component: DateRangePicker,
  args: {
    showTime: false,
    disabled: false,
    presets: false,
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
    disabled: { control: 'boolean', description: 'Disables the trigger and preset buttons.' },
    presets: {
      control: 'boolean',
      description: 'true renders the built-in legacy presets; pass an array for custom ones; omit for none.',
    },
    placeholder: { control: 'text', description: 'Overrides the messages.datePicker.rangePlaceholder text.' },
    formatDate: {
      control: false,
      description: 'Overrides the default locale-independent YYYY-MM-DD[ HH:mm:ss] format.',
    },
    calendarProps: { control: false, description: 'Extra props forwarded to the underlying range Calendar.' },
  },
} satisfies Meta<typeof DateRangePicker>;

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
        <p className="mb-1 text-sm font-medium text-muted-foreground">Built-in presets</p>
        <DateRangePicker presets calendarProps={{ defaultMonth: new Date(2026, 8, 1) }} />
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
          presets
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
      presets
      calendarProps={{ defaultMonth: new Date(2026, 8, 1) }}
      onValueChange={onInteractionChange}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const preset = canvas.getByRole('button', { name: 'Last 7 days' });
    await userEvent.click(preset);
    await expect(onInteractionChange).toHaveBeenCalled();
    await expect(preset).toHaveAttribute('aria-pressed', 'true');
  },
};
