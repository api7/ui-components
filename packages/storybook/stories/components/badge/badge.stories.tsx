import { Badge } from '@api7/ui-components';
import { FAMILIES } from '@api7/ui-components/tokens';
import type { Meta, StoryObj } from '@storybook/react-vite';

const LONG_LABEL =
  'This label is intentionally long enough to exceed the five hundred pixel maximum width of a badge and demonstrate its truncation behavior';

const meta = {
  title: 'Badge',
  component: Badge,
  args: {
    color: 'gray',
    dot: false,
    children: 'Badge',
  },
  argTypes: {
    color: {
      control: 'select',
      options: FAMILIES,
      description: 'Palette family used for the background and text color.',
    },
    dot: {
      control: 'boolean',
      description: 'Shows a small leading dot in the current text color.',
    },
    children: { control: 'text', description: 'Label rendered inside the badge; truncates past 500px.' },
    className: { control: false, description: 'Additional classes merged onto the badge.' },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Without dot</span>
        <div className="flex flex-wrap items-center gap-2">
          {FAMILIES.map((family) => (
            <Badge key={family} color={family}>
              {family}
            </Badge>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">With dot</span>
        <div className="flex flex-wrap items-center gap-2">
          {FAMILIES.map((family) => (
            <Badge key={family} color={family} dot>
              {family}
            </Badge>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Long label truncates at 500px</span>
        <Badge color="blue">{LONG_LABEL}</Badge>
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
};
