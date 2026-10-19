import { DatePicker } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

const meta = {
  title: 'DatePicker',
  component: DatePicker,
  args: {
    showTime: false,
    disabled: false,
    onValueChange: fn(),
    calendarProps: { defaultMonth: new Date(2026, 8, 1) },
  },
  argTypes: {
    value: { control: false, description: 'Controlled selected date.' },
    defaultValue: { control: false, description: 'Initial selected date when uncontrolled.' },
    onValueChange: { control: false, description: 'Called with the new date, or undefined when cleared.' },
    showTime: { control: 'boolean', description: 'Adds a time input and switches the display to include HH:mm:ss.' },
    disabled: { control: 'boolean', description: 'Disables the trigger.' },
    placeholder: { control: 'text', description: 'Overrides the messages.datePicker.placeholder text.' },
    formatDate: {
      control: false,
      description: 'Overrides the default locale-independent YYYY-MM-DD[ HH:mm:ss] format.',
    },
    calendarProps: {
      control: false,
      description: 'Extra props forwarded to the underlying single-selection Calendar.',
    },
  },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap gap-8 p-6">
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Placeholder</p>
        <DatePicker calendarProps={{ defaultMonth: new Date(2026, 8, 1) }} />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Preselected</p>
        <DatePicker defaultValue={new Date(2026, 8, 15)} calendarProps={{ defaultMonth: new Date(2026, 8, 1) }} />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">With time</p>
        <DatePicker
          showTime
          defaultValue={new Date(2026, 8, 15, 9, 30, 0)}
          calendarProps={{ defaultMonth: new Date(2026, 8, 1) }}
        />
      </div>
      <div>
        <p className="mb-1 text-sm font-medium text-muted-foreground">Disabled</p>
        <DatePicker
          disabled
          defaultValue={new Date(2026, 8, 15)}
          calendarProps={{ defaultMonth: new Date(2026, 8, 1) }}
        />
      </div>
    </div>
  ),
};

const onInteractionChange = fn();

export const Interactions: Story = {
  render: () => (
    <DatePicker calendarProps={{ defaultMonth: new Date(2026, 8, 1) }} onValueChange={onInteractionChange} />
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button');
    await userEvent.click(trigger);
    const day = document.querySelector('button[data-day="2026-09-15"]');
    if (!day) throw new Error('Expected a day button for 2026-09-15');
    await userEvent.click(day);
    await expect(onInteractionChange).toHaveBeenCalled();
    await expect(trigger).toHaveTextContent('2026-09-15');
  },
};
