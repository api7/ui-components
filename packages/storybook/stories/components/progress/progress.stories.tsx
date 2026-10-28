import { Progress } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

const SIZES = ['xs', 'sm', 'md'] as const;
const VARIANTS = ['default', 'success', 'warning', 'destructive'] as const;

const meta = {
  title: 'Progress',
  component: Progress,
  args: {
    value: 40,
    size: 'sm',
    variant: 'default',
    'aria-label': 'Upload progress',
  },
  argTypes: {
    value: {
      control: { type: 'range', min: 0, max: 100, step: 1 },
      description: 'Current value. A `null` value makes the bar indeterminate.',
    },
    size: {
      control: 'select',
      options: SIZES,
      description: 'Height of the bar.',
    },
    variant: {
      control: 'select',
      options: VARIANTS,
      description: 'Colour of the fill.',
    },
    'aria-label': {
      control: 'text',
      description: 'Accessible name. The bar has no default one, so give it this or an `aria-labelledby`.',
    },
    className: {
      control: 'text',
      description: 'Additional classes merged onto the root. The bar fills the width of its container.',
    },
  },
  render: (args) => (
    <div className="w-80">
      <Progress {...args} />
    </div>
  ),
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    await expect(within(canvasElement).getByRole('progressbar', { name: 'Upload progress' })).toHaveAttribute(
      'aria-valuenow',
      String(args.value)
    );
  },
};

export const Variants: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Sizes</span>
        <div className="flex flex-col gap-3">
          {SIZES.map((size) => (
            <Progress key={size} size={size} value={60} aria-label={`Size ${size}`} />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Variants</span>
        <div className="flex flex-col gap-3">
          {VARIANTS.map((variant) => (
            <Progress key={variant} variant={variant} value={60} aria-label={`Variant ${variant}`} />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Indeterminate</span>
        <Progress value={null} size="xs" aria-label="Uploading" />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">With a label and a value</span>
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span id="usage-label">Cores</span>
            <span>45 / 100</span>
          </div>
          <Progress value={45} aria-labelledby="usage-label" />
        </div>
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
};
