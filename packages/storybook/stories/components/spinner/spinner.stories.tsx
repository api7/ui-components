import { Spinner } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

const SIZES = ['xs', 'sm', 'md', 'lg'] as const;

const meta = {
  title: 'Spinner',
  component: Spinner,
  args: {
    size: 'md',
  },
  argTypes: {
    size: {
      control: 'select',
      options: SIZES,
      description: 'Width and height of the spinner.',
    },
    className: {
      control: 'text',
      description:
        'Additional classes merged onto the SVG. The colour follows the text colour, so set it with a `text-*` class.',
    },
    'aria-label': {
      control: 'text',
      description: 'Replaces the localized default name that screen readers announce.',
    },
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status', { name: 'Loading' })).toBeInTheDocument();
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Sizes</span>
        <div className="flex items-center gap-4">
          {SIZES.map((size) => (
            <Spinner key={size} size={size} aria-label={`Loading ${size}`} />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Colours</span>
        <div className="flex items-center gap-4">
          <Spinner aria-label="Loading default" />
          <Spinner className="text-primary-text" aria-label="Loading primary" />
          <Spinner className="text-muted-foreground" aria-label="Loading muted" />
          <Spinner className="text-destructive-text" aria-label="Loading destructive" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">With a message</span>
        <div className="flex w-48 flex-col items-center gap-2 py-6">
          <Spinner />
          <span className="text-sm text-muted-foreground">Loading resources</span>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Inline</span>
        <span className="inline-flex items-center gap-2 text-sm">
          <Spinner size="xs" aria-label="Loading more" />
          Loading more
        </span>
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
  play: undefined,
};
