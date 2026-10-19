import { Alert, AlertDescription, AlertTitle, type AlertProps } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';

const VARIANTS = ['info', 'success', 'warning', 'destructive'] as const;

type AlertPlaygroundArgs = Omit<AlertProps, 'icon' | 'variant' | 'children'> & {
  variant: (typeof VARIANTS)[number];
  icon: boolean;
  title: string;
  description: string;
};

const meta = {
  title: 'Alert',
  component: Alert,
  args: {
    variant: 'info',
    icon: true,
    title: 'Draft saved',
    description: 'Your changes are stored locally.',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: VARIANTS,
      description: 'Visual style of the alert; also selects its default icon and ARIA role.',
    },
    icon: {
      control: 'boolean',
      description: 'Shows the default icon for the variant when true; hides the icon when false.',
    },
    title: { control: 'text', description: 'Text of the AlertTitle.' },
    description: { control: 'text', description: 'Text of the AlertDescription.' },
    className: { control: false, description: 'Additional classes merged onto the alert.' },
  },
  render: (args) => (
    <Alert variant={args.variant} icon={args.icon ? undefined : false}>
      <AlertTitle>{args.title}</AlertTitle>
      <AlertDescription>{args.description}</AlertDescription>
    </Alert>
  ),
} satisfies Meta<AlertPlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">With title</span>
        <div className="flex flex-col gap-3">
          {VARIANTS.map((variant) => (
            <Alert key={variant} variant={variant}>
              <AlertTitle>{`${variant} alert`}</AlertTitle>
              <AlertDescription>{`Description text for the ${variant} alert.`}</AlertDescription>
            </Alert>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Without title</span>
        <div className="flex flex-col gap-3">
          {VARIANTS.map((variant) => (
            <Alert key={variant} variant={variant}>
              <AlertDescription>{`${variant} alert with description only, no title.`}</AlertDescription>
            </Alert>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Without icon</span>
        <div className="flex flex-col gap-3">
          {VARIANTS.map((variant) => (
            <Alert key={variant} variant={variant} icon={false}>
              <AlertTitle>{`${variant} alert`}</AlertTitle>
              <AlertDescription>The icon prop is false, so no leading icon is rendered.</AlertDescription>
            </Alert>
          ))}
        </div>
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
};
