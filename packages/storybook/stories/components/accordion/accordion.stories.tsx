import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  Button,
  Input,
  LabeledField,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

const meta = {
  title: 'Accordion',
  component: Accordion,
  args: { defaultValue: ['general'], multiple: false, disabled: false, onValueChange: fn() },
  argTypes: {
    defaultValue: { control: 'object', description: 'Initial expanded item values.' },
    value: { control: false, description: 'Controlled expanded item values, paired with onValueChange.' },
    multiple: { control: 'boolean', description: 'Allows more than one item to be open.' },
    disabled: { control: 'boolean' },
    keepMounted: { control: 'boolean', description: 'Preserves the contents of closed panels.' },
    onValueChange: { control: false },
    render: { control: false },
    className: { control: false },
    orientation: { table: { disable: true } },
    loopFocus: { table: { disable: true } },
  },
  render: (args) => (
    <Accordion {...args} className="w-full max-w-xl">
      <AccordionItem value="general">
        <AccordionHeader>
          <AccordionTrigger>General</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>Manage your workspace preferences.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="notifications">
        <AccordionHeader>
          <AccordionTrigger>Email preferences</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>Choose which updates you receive.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="archived" disabled>
        <AccordionHeader>
          <AccordionTrigger>Archived settings</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>These settings are currently unavailable.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const general = canvas.getByRole('button', { name: 'General' });
    const notifications = canvas.getByRole('button', { name: 'Email preferences' });
    await expect(general).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(notifications);
    await expect(general).toHaveAttribute('aria-expanded', 'false');
    await expect(notifications).toHaveAttribute('aria-expanded', 'true');
    await expect(args.onValueChange).toHaveBeenCalledWith(['notifications'], expect.anything());
    await userEvent.keyboard(' ');
    await waitFor(() => expect(canvas.queryByText('Choose which updates you receive.')).not.toBeInTheDocument());
    await userEvent.keyboard('{Enter}');
    await expect(notifications).toHaveAttribute('aria-expanded', 'true');
  },
};

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <form className="w-full max-w-xl space-y-3">
      <h2 className="text-sm font-semibold">Multiple sections with independent actions</h2>
      <Accordion multiple keepMounted defaultValue={['general', 'notifications']}>
        <AccordionItem value="general">
          <div className="flex items-center gap-2 pr-2">
            <AccordionHeader className="flex-1">
              <AccordionTrigger>General settings</AccordionTrigger>
            </AccordionHeader>
            <Button type="reset" variant="ghost" size="sm">
              Reset
            </Button>
          </div>
          <AccordionContent>
            <LabeledField label="Workspace name" description="This value is preserved when the section is closed.">
              <Input defaultValue="Design workspace" />
            </LabeledField>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="notifications">
          <AccordionHeader>
            <AccordionTrigger>Email preferences</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>
            <p className="text-muted-foreground">
              Weekly summaries are delivered every Monday. You can keep this section open alongside the general
              settings.
            </p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="advanced">
          <AccordionHeader>
            <AccordionTrigger>Advanced preferences</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Additional workspace preferences.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="archived" disabled>
          <AccordionHeader>
            <AccordionTrigger>Archived settings</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>These settings are currently unavailable.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const general = canvas.getByRole('button', { name: 'General settings' });
    const input = canvas.getByRole('textbox', { name: 'Workspace name' });
    await userEvent.clear(input);
    await userEvent.type(input, 'Draft name');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(input).toHaveValue('Design workspace');
    await expect(general).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Advanced preferences' }));
    await expect(general).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', { name: 'Email preferences' })).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Advanced preferences' }));
  },
};

function ControlledExample() {
  const [value, setValue] = useState<string[]>(['overview']);
  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setValue(['overview', 'details'])}>
          Expand all
        </Button>
        <Button variant="outline" onClick={() => setValue([])}>
          Collapse all
        </Button>
      </div>
      <Accordion multiple value={value} onValueChange={setValue}>
        <AccordionItem value="overview">
          <AccordionHeader>
            <AccordionTrigger>Overview</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>A summary of the workspace.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="details">
          <AccordionHeader>
            <AccordionTrigger>Details</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>More information about the workspace.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export const Controlled: Story = {
  parameters: { controls: { disable: true } },
  render: () => <ControlledExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Expand all' }));
    await expect(canvas.getByRole('button', { name: 'Overview' })).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', { name: 'Details' })).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse all' }));
    await expect(canvas.getByRole('button', { name: 'Overview' })).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getByRole('button', { name: 'Details' })).toHaveAttribute('aria-expanded', 'false');
  },
};
