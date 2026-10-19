import type { Meta, StoryObj } from '@storybook/react-vite';

const SIZES = [
  { name: 'text-xs', className: 'text-xs', px: 12 },
  { name: 'text-sm', className: 'text-sm', px: 14 },
  { name: 'text-base', className: 'text-base', px: 16 },
  { name: 'text-lg', className: 'text-lg', px: 18 },
] as const;

function TypeScale() {
  return (
    <div className="flex flex-col gap-3 font-sans">
      {SIZES.map((size) => (
        <p key={size.name} className={size.className}>
          {size.name} ({size.px}px) The quick brown fox jumps over the lazy dog
        </p>
      ))}
    </div>
  );
}

const meta = {
  title: 'Typography',
  component: TypeScale,
} satisfies Meta<typeof TypeScale>;

export default meta;

export const Scale: StoryObj<typeof meta> = {};
