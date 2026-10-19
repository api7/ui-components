import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar } from '@api7/ui-components';

const PICTURE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#3b82f6"/><circle cx="48" cy="38" r="16" fill="#fff"/><rect x="20" y="62" width="56" height="30" rx="14" fill="#fff"/></svg>',
  );

const meta = {
  title: 'Avatar',
  component: Avatar,
  args: { name: 'Ada Lovelace', size: 'md' },
  argTypes: {
    src: { control: 'text', description: 'Address of the picture. Missing or broken addresses show the initial.' },
    name: { control: 'text', description: 'Source of the initial and of the colour behind it.' },
    size: { control: 'select', options: ['sm', 'md', 'lg', 'xl'], description: 'Diameter: 24, 28, 40 or 96 pixels.' },
    alt: { control: 'text', description: 'Description of the picture; empty when the name is written next to it.' },
    className: { control: false, description: 'Additional classes merged onto the avatar.' },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <Avatar key={size} name="Ada Lovelace" size={size} />
      ))}
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const WithPicture: Story = {
  args: { src: PICTURE, size: 'lg' },
};

export const BrokenPictureFallsBackToTheInitial: Story = {
  args: { src: 'data:image/png;base64,AAAA', size: 'lg' },
};

export const Initials: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      {['Ada Lovelace', 'Grace Hopper', 'Linus', '山田太郎', '🚀 Rocket', ''].map((name) => (
        <Avatar key={name} name={name} size="lg" />
      ))}
    </div>
  ),
  parameters: { controls: { disable: true } },
};
