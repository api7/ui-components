import type { Meta, StoryObj } from '@storybook/react-vite';

const RADII = [
  { className: 'rounded-sm', label: 'rounded-sm', value: '2px' },
  { className: 'rounded-md', label: 'rounded-md', value: '4px' },
  { className: 'rounded-lg', label: 'rounded-lg', value: '8px' },
  { className: 'rounded-full', label: 'rounded-full', value: 'full' },
] as const;

function RadiusScale() {
  return (
    <div className="flex flex-wrap gap-6">
      {RADII.map((radius) => (
        <figure key={radius.className} className="m-0 flex flex-col items-center gap-2">
          <div className={`size-16 border border-border bg-muted ${radius.className}`} />
          <figcaption className="text-xs text-muted-foreground">
            {radius.label} ({radius.value})
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

const meta = {
  title: 'Radius',
  component: RadiusScale,
} satisfies Meta<typeof RadiusScale>;

export default meta;

export const All: StoryObj<typeof meta> = {};
