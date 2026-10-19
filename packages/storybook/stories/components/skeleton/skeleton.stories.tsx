import { Skeleton, type SkeletonProps } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';

const PRESETS = ['text-line', 'avatar', 'card'] as const;
type SkeletonPreset = (typeof PRESETS)[number];

const PRESET_CLASSES: Record<SkeletonPreset, string> = {
  'text-line': 'h-4 w-48',
  avatar: 'size-10 rounded-full',
  card: 'h-32 w-64',
};

type SkeletonPlaygroundArgs = SkeletonProps & { preset: SkeletonPreset };

const meta = {
  title: 'Skeleton',
  component: Skeleton,
  args: {
    preset: 'text-line',
  },
  argTypes: {
    preset: {
      control: 'select',
      options: PRESETS,
      description: 'Size and shape preset built from classes that exist in the theme scale.',
    },
    className: {
      control: false,
      description: 'Additional classes merged onto the skeleton; this story derives them from the preset control.',
    },
  },
  render: (args) => <Skeleton className={PRESET_CLASSES[args.preset]} />,
} satisfies Meta<SkeletonPlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Text lines</span>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Avatar circle</span>
        <div className="size-10 overflow-hidden rounded-full">
          <Skeleton className="size-full" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Card</span>
        <div className="flex w-64 flex-col gap-3">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
};
