import {
  describeRelativeDateRange,
  RelativeDateRangePicker,
  type RelativeDateRangePreset,
  type RelativeDateRangeValue,
  resolveRelativeDateRange,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

const DAY_SECONDS = 86_400;

const presets: RelativeDateRangePreset[] = [
  { label: 'Last 5 minutes', from: 'now-5m', to: 'now' },
  { label: 'Last 15 minutes', from: 'now-15m', to: 'now' },
  { label: 'Last 1 hour', from: 'now-1h', to: 'now' },
  { label: 'Last 6 hours', from: 'now-6h', to: 'now' },
  { label: 'Last 1 day', from: 'now-1d', to: 'now' },
  { label: 'Last 1 week', from: 'now-1w', to: 'now' },
];

const nowSeconds = () => Math.floor(Date.now() / 1000);

/** Keeps its own value so the story stays interactive, and shows what the range resolves to at this moment. */
function Demo({
  initial,
  presets,
  maxSpanSeconds,
  onChange,
}: {
  initial: RelativeDateRangeValue;
  presets: readonly RelativeDateRangePreset[];
  maxSpanSeconds: number;
  onChange: (value: RelativeDateRangeValue) => void;
}) {
  const [value, setValue] = useState(initial);
  const resolved = resolveRelativeDateRange(value, nowSeconds(), maxSpanSeconds);
  return (
    <div className="flex flex-col items-start gap-3">
      <RelativeDateRangePicker
        value={value}
        onChange={(next) => {
          setValue(next);
          onChange(next);
        }}
        presets={presets}
        maxSpanSeconds={maxSpanSeconds}
        now={nowSeconds}
      />
      <p className="text-sm text-muted-foreground">
        {describeRelativeDateRange(value, (seconds) => new Date(seconds * 1000).toISOString())}
        {'start' in resolved ? `: ${resolved.end - resolved.start} seconds` : ''}
      </p>
    </div>
  );
}

const meta = {
  title: 'RelativeDateRangePicker',
  component: RelativeDateRangePicker,
  args: {
    value: { from: 'now-1h', to: 'now' },
    onChange: fn(),
    presets,
    maxSpanSeconds: 30 * DAY_SECONDS,
    now: nowSeconds,
  },
  argTypes: {
    value: { control: 'object', description: 'The two ends as text: `now`, `now-5m` (units m, h, d, w) or a moment.' },
    onChange: { control: false, description: 'Fired with the two ends in their one written form.' },
    presets: { control: 'object', description: 'The quick ranges: a label and the two ends each fills in.' },
    maxSpanSeconds: { control: { type: 'number', min: 60 }, description: 'The longest range that can be chosen.' },
    now: { control: false, description: 'The moment a range is checked against, in seconds.' },
  },
  // The value is the one the demo starts from, so a change of the control starts it again.
  render: (args) => (
    <Demo
      key={`${args.value.from}|${args.value.to}`}
      initial={args.value}
      presets={args.presets}
      maxSpanSeconds={args.maxSpanSeconds}
      onChange={args.onChange}
    />
  ),
} satisfies Meta<typeof RelativeDateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Interactions: Story = {
  play: async ({ canvas, args }) => {
    const body = within(document.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Last 1 hour' }));
    await userEvent.click(await body.findByRole('button', { name: /^Last 6 hours$/ }));
    await expect(args.onChange).toHaveBeenCalledWith({ from: 'now-6h', to: 'now' });
    await expect(await canvas.findByRole('button', { name: 'Last 6 hours' })).toBeVisible();
  },
};
