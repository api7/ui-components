import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Plus } from 'lucide-react';
import { Button, buttonVariants } from '@api7/ui-components';

const VARIANTS = ['primary', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const;
const TEXT_SIZES = ['sm', 'md', 'lg'] as const;

const TEXT_CHILDREN = 'Button';
const ICON_TEXT_CHILDREN = (
  <>
    <Plus /> Add route
  </>
);
const ICON_ONLY_CHILDREN = <Plus />;

const meta = {
  title: 'Button',
  component: Button,
  args: {
    children: TEXT_CHILDREN,
    variant: 'primary',
    size: 'md',
    loading: false,
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    children: {
      control: { type: 'select' },
      options: ['Text', 'Icon + text', 'Icon only'],
      mapping: {
        Text: TEXT_CHILDREN,
        'Icon + text': ICON_TEXT_CHILDREN,
        'Icon only': ICON_ONLY_CHILDREN,
      },
      description: 'Content rendered inside the button.',
    },
    variant: {
      control: 'select',
      options: VARIANTS,
      description: 'Visual style of the button.',
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg', 'icon'],
      description: 'Height and padding of the button.',
    },
    loading: {
      control: 'boolean',
      description: 'Shows a spinner and blocks interaction while true.',
    },
    loadingLabel: {
      control: 'text',
      description:
        'Screen-reader label announced while loading; falls back to the localized "Loading" message.',
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the button and blocks pointer and keyboard interaction.',
    },
    focusableWhenDisabled: {
      control: 'boolean',
      description: 'Keeps the button focusable while disabled; defaults to true while loading.',
    },
    onClick: { control: false, description: 'Fired on click; not fired while loading or disabled.' },
    nativeButton: {
      control: false,
      description: 'Whether render points at a native `<button>`. Leave true unless composing a non-button element.',
    },
    render: { control: false, description: 'Replaces the rendered element or composes with another component.' },
    className: { control: false, description: 'Additional classes merged onto the button.' },
  },
  render: ({ children, ...args }) => (
    <Button {...args} aria-label={children === ICON_ONLY_CHILDREN ? 'Add route' : undefined}>
      {children}
    </Button>
  ),
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const IconOnly: Story = {
  args: { children: ICON_ONLY_CHILDREN, variant: 'outline' },
  parameters: { controls: { disable: true } },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {TEXT_SIZES.map((size) => (
        <div key={size} className="flex flex-col gap-2">
          <span className="text-sm font-medium text-muted-foreground">{`Size: ${size}`}</span>
          <div className="flex flex-wrap items-center gap-3">
            {VARIANTS.map((variant) => (
              <Button key={variant} variant={variant} size={size}>
                {`${variant} ${size}`}
              </Button>
            ))}
          </div>
        </div>
      ))}
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Icon (size: icon)</span>
        <div className="flex flex-wrap items-center gap-3">
          {VARIANTS.map((variant) => (
            <div key={variant} className="flex flex-col items-center gap-1">
              <Button variant={variant} size="icon" aria-label={`${variant} icon button`}>
                <Plus />
              </Button>
              <span className="text-xs text-muted-foreground">{variant}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Disabled</span>
        <div className="flex flex-wrap items-center gap-3">
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} disabled>
              {`${variant} disabled`}
            </Button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Loading</span>
        <div className="flex flex-wrap items-center gap-3">
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} loading>
              {`${variant} loading`}
            </Button>
          ))}
        </div>
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const AsLink: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <a href="/docs" data-slot="button" className={buttonVariants({ variant: 'link' })}>
        Link styled button
      </a>
      <a href="/docs" data-slot="button" className={buttonVariants({ variant: 'outline' })}>
        Outline styled anchor
      </a>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

const defaultOnClick = fn();
const loadingOnClick = fn();
const disabledOnClick = fn();

export const Interactions: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Button onClick={defaultOnClick}>Default</Button>
      <Button loading onClick={loadingOnClick}>
        Loading state
      </Button>
      <Button disabled onClick={disabledOnClick}>
        Disabled
      </Button>
    </div>
  ),
  parameters: { controls: { disable: true } },
  play: async ({ canvas, userEvent, step }) => {
    await step('Click fires onClick', async () => {
      const button = canvas.getByRole('button', { name: 'Default' });
      await userEvent.click(button);
      await expect(defaultOnClick).toHaveBeenCalledTimes(1);
    });
    await step('Loading blocks the click and keeps aria-disabled', async () => {
      const button = canvas.getByRole('button', { name: /Loading state/ });
      // A real pointer click is blocked by `pointer-events: none` on the disabled look, so this
      // dispatches the click event directly (like a keyboard activation would) to exercise Base
      // UI's own disabled check in the click handler rather than the browser's hit-testing.
      button.click();
      await expect(loadingOnClick).not.toHaveBeenCalled();
      await expect(button).toHaveAttribute('aria-disabled', 'true');
    });
    await step('Disabled blocks the click', async () => {
      const button = canvas.getByRole('button', { name: 'Disabled' });
      button.click();
      await expect(disabledOnClick).not.toHaveBeenCalled();
      await expect(button).toBeDisabled();
    });
  },
};
