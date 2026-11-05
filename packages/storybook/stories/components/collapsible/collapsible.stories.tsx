import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Input, LabeledField } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useId, useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

const meta = {
  title: 'Collapsible',
  component: Collapsible,
  args: { defaultOpen: false, disabled: false, onOpenChange: fn() },
  argTypes: {
    defaultOpen: { control: 'boolean', description: 'Initial state when uncontrolled.' },
    open: { control: false, description: 'Controlled state, paired with onOpenChange.' },
    disabled: { control: 'boolean', description: 'Disables the disclosure trigger.' },
    onOpenChange: { control: false },
    render: { control: false },
    className: { control: false },
  },
  render: (args) => (
    <Collapsible {...args} className="w-full max-w-lg rounded-lg border border-border bg-background p-4">
      <CollapsibleTrigger className="w-full">Additional details</CollapsibleTrigger>
      <CollapsibleContent>
        <p className="pt-3 text-muted-foreground">These details can be opened and closed independently.</p>
      </CollapsibleContent>
    </Collapsible>
  ),
} satisfies Meta<typeof Collapsible>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Additional details' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(args.onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    await userEvent.keyboard(' ');
    await waitFor(() =>
      expect(canvas.queryByText('These details can be opened and closed independently.')).not.toBeInTheDocument()
    );
    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  },
};

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div className="space-y-2">
        <h2 className="text-sm font-semibold">Expanded with a persistent form</h2>
        <Collapsible defaultOpen className="rounded-lg border border-border bg-background p-4">
          <CollapsibleTrigger className="w-full">Display settings</CollapsibleTrigger>
          <CollapsibleContent keepMounted>
            <div className="space-y-3 pt-3">
              <p className="text-sm text-muted-foreground">Your draft stays here when this section is closed.</p>
              <LabeledField label="Display name">
                <Input defaultValue="My workspace" />
              </LabeledField>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
      <div className="space-y-2">
        <h2 className="text-sm font-semibold">Collapsed</h2>
        <Collapsible className="rounded-lg border border-border bg-background p-4">
          <CollapsibleTrigger className="w-full">More information</CollapsibleTrigger>
          <CollapsibleContent>
            <p className="pt-3">A separate disclosure with its own state.</p>
          </CollapsibleContent>
        </Collapsible>
      </div>
      <div className="space-y-2">
        <h2 className="text-sm font-semibold">Disabled</h2>
        <Collapsible disabled className="rounded-lg border border-border bg-background p-4">
          <CollapsibleTrigger className="w-full">Unavailable details</CollapsibleTrigger>
          <CollapsibleContent>Additional information.</CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  ),
};

function ControlledExample() {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="w-full max-w-lg rounded-lg border border-border bg-background p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold">Advanced settings</span>
        <CollapsibleTrigger render={<Button variant="outline" size="sm" />}>
          {open ? 'Hide settings' : 'Show settings'}
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent keepMounted>
        <div className="space-y-3 pt-3">
          <LabeledField label="Description">
            <Input defaultValue="Personal workspace" />
          </LabeledField>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Done
          </Button>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export const Controlled: Story = {
  parameters: { controls: { disable: true } },
  render: () => <ControlledExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show settings' }));
    const input = canvas.getByRole('textbox', { name: 'Description' });
    await userEvent.clear(input);
    await userEvent.type(input, 'Unfinished changes');
    await userEvent.click(canvas.getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(input).not.toBeVisible());
    await userEvent.click(canvas.getByRole('button', { name: 'Show settings' }));
    await expect(canvas.getByRole('textbox', { name: 'Description' })).toHaveValue('Unfinished changes');
  },
};

const sections = [
  { id: 'general', title: 'General settings', description: 'Manage your workspace preferences.' },
  { id: 'email', title: 'Email preferences', description: 'Choose which updates you receive.' },
];

function GroupedExample() {
  const groupId = useId();
  const [expanded, setExpanded] = useState(['general']);
  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setExpanded(sections.map((section) => section.id))}>
          Expand all
        </Button>
        <Button variant="outline" onClick={() => setExpanded([])}>
          Collapse all
        </Button>
      </div>
      {sections.map((section) => (
        <Collapsible
          key={section.id}
          open={expanded.includes(section.id)}
          onOpenChange={(open) =>
            setExpanded((current) => (open ? [...current, section.id] : current.filter((id) => id !== section.id)))
          }
          className="rounded-lg border border-border bg-background p-4"
        >
          <h3>
            <CollapsibleTrigger id={`${groupId}-${section.id}`} className="w-full">
              {section.title}
            </CollapsibleTrigger>
          </h3>
          <CollapsibleContent keepMounted role="region" aria-labelledby={`${groupId}-${section.id}`}>
            <p className="pt-3 text-muted-foreground">{section.description}</p>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  );
}

export const Grouped: Story = {
  parameters: { controls: { disable: true } },
  render: () => <GroupedExample />,
  play: async ({ canvas, userEvent }) => {
    const general = canvas.getByRole('button', { name: 'General settings' });
    const email = canvas.getByRole('button', { name: 'Email preferences' });
    await userEvent.click(email);
    await expect(general).toHaveAttribute('aria-expanded', 'true');
    await expect(email).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(general);
    await expect(general).toHaveAttribute('aria-expanded', 'false');
    await expect(email).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse all' }));
    await expect(general).toHaveAttribute('aria-expanded', 'false');
    await expect(email).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(canvas.getByRole('button', { name: 'Expand all' }));
    await waitFor(() => expect(canvas.getByRole('region', { name: 'General settings' })).toBeVisible());
    await waitFor(() => expect(canvas.getByRole('region', { name: 'Email preferences' })).toBeVisible());
  },
};
