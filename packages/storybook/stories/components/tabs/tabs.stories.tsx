import { Tabs, TabsContent, TabsList, TabsTrigger } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

const meta = {
  title: 'Tabs',
  component: Tabs,
  args: {
    defaultValue: 'overview',
    orientation: 'horizontal',
    onValueChange: fn(),
  },
  argTypes: {
    defaultValue: {
      control: 'inline-radio',
      options: ['overview', 'usage', 'settings'],
      description: 'Initial active tab for an uncontrolled Tabs.',
    },
    value: { control: false, description: 'Controlled active tab value; pair with onValueChange to update it.' },
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
      description: 'Layout flow direction of the tab list and indicator.',
    },
    onValueChange: { control: false, description: 'Fired when the active tab changes.' },
    render: { control: false, description: 'Replaces the rendered element or composes with another component.' },
    className: { control: false, description: 'Additional classes merged onto the root.' },
  },
  render: (args) => (
    <Tabs {...args}>
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="usage">Usage</TabsTrigger>
        <TabsTrigger value="settings" disabled>
          Settings
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Workspace stats and activity.</TabsContent>
      <TabsContent value="usage">Milestones and deadlines.</TabsContent>
      <TabsContent value="settings">Profile and preferences.</TabsContent>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">Default</p>
        <Tabs defaultValue="one">
          <TabsList>
            <TabsTrigger value="one">One</TabsTrigger>
            <TabsTrigger value="two">Two</TabsTrigger>
            <TabsTrigger value="three">Three</TabsTrigger>
          </TabsList>
          <TabsContent value="one">Panel one</TabsContent>
          <TabsContent value="two">Panel two</TabsContent>
          <TabsContent value="three">Panel three</TabsContent>
        </Tabs>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">With icons</p>
        <Tabs defaultValue="one">
          <TabsList>
            <TabsTrigger value="one">
              <span aria-hidden className="mr-1">
                *
              </span>
              One
            </TabsTrigger>
            <TabsTrigger value="two">
              <span aria-hidden className="mr-1">
                *
              </span>
              Two
            </TabsTrigger>
          </TabsList>
          <TabsContent value="one">Panel one</TabsContent>
          <TabsContent value="two">Panel two</TabsContent>
        </Tabs>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">Disabled item</p>
        <Tabs defaultValue="one">
          <TabsList>
            <TabsTrigger value="one">One</TabsTrigger>
            <TabsTrigger value="two" disabled>
              Two (disabled)
            </TabsTrigger>
          </TabsList>
          <TabsContent value="one">Panel one</TabsContent>
          <TabsContent value="two">Panel two</TabsContent>
        </Tabs>
      </div>
      <div className="flex max-w-xs flex-col gap-2">
        <p className="text-sm text-muted-foreground">Long labels overflow</p>
        <Tabs defaultValue="one">
          <TabsList>
            <TabsTrigger value="one">A very long first tab label</TabsTrigger>
            <TabsTrigger value="two">An even longer second tab label</TabsTrigger>
            <TabsTrigger value="three">Third label also long</TabsTrigger>
          </TabsList>
          <TabsContent value="one">Panel one</TabsContent>
          <TabsContent value="two">Panel two</TabsContent>
          <TabsContent value="three">Panel three</TabsContent>
        </Tabs>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">Vertical orientation</p>
        <Tabs defaultValue="one" orientation="vertical">
          <TabsList>
            <TabsTrigger value="one">One</TabsTrigger>
            <TabsTrigger value="two">Two</TabsTrigger>
          </TabsList>
          <TabsContent value="one">Panel one</TabsContent>
          <TabsContent value="two">Panel two</TabsContent>
        </Tabs>
      </div>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

export const Interactions: Story = {
  play: async ({ args, canvas, userEvent, step }) => {
    const overview = canvas.getByRole('tab', { name: 'Overview' });
    const usage = canvas.getByRole('tab', { name: 'Usage' });

    await step('Click switches the active tab and panel', async () => {
      await expect(overview).toHaveAttribute('aria-selected', 'true');
      await userEvent.click(usage);
      await expect(usage).toHaveAttribute('aria-selected', 'true');
      await expect(canvas.getByText('Milestones and deadlines.')).toBeVisible();
      await expect(args.onValueChange).toHaveBeenCalledWith('usage', expect.anything());
    });

    await step('ArrowLeft moves focus, and Enter activates the focused tab', async () => {
      usage.focus();
      await userEvent.keyboard('{ArrowLeft}');
      await expect(overview).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(overview).toHaveAttribute('aria-selected', 'true');
      await expect(args.onValueChange).toHaveBeenCalledWith('overview', expect.anything());
    });
  },
};
