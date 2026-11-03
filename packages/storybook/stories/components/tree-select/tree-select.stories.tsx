import { Badge, Button, Field, FieldError, FieldLabel, TreeSelect, type TreeSelectNode } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, within } from 'storybook/test';

const nodes: TreeSelectNode[] = [
  {
    value: 'design',
    label: 'Design',
    selectable: false,
    children: [
      { value: 'research', label: 'Research' },
      {
        value: 'product',
        label: 'Product design',
        children: [
          { value: 'web', label: 'Web' },
          { value: 'mobile', label: 'Mobile' },
        ],
      },
      { value: 'brand', label: 'Brand', disabled: true },
    ],
  },
  {
    value: 'engineering',
    label: 'Engineering',
    selectable: false,
    children: [
      { value: 'frontend', label: 'Frontend' },
      { value: 'backend', label: 'Backend' },
      { value: 'infrastructure', label: 'Infrastructure' },
    ],
  },
];

const meta = {
  title: 'TreeSelect',
  component: TreeSelect,
  args: { nodes, 'aria-label': 'Team', placeholder: 'Select a team', clearable: true, className: 'w-80 max-w-full' },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof TreeSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Multiple: Story = {
  render: () => (
    <div className="min-h-[480px] max-w-full p-4">
      <Field className="w-80 max-w-full">
        <FieldLabel>Teams</FieldLabel>
        <TreeSelect nodes={nodes} multiple defaultValue={['web', 'frontend']} defaultExpandAll defaultOpen clearable />
      </Field>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex max-w-full flex-wrap gap-8 p-4">
      <Field className="w-64 max-w-full">
        <FieldLabel>Single selection</FieldLabel>
        <TreeSelect nodes={nodes} defaultValue="research" clearable />
      </Field>
      <Field className="w-64 max-w-full" disabled>
        <FieldLabel>Disabled</FieldLabel>
        <TreeSelect nodes={nodes} multiple defaultValue={['web', 'frontend']} clearable />
      </Field>
      <Field className="w-64 max-w-full">
        <FieldLabel>Read only</FieldLabel>
        <TreeSelect nodes={nodes} multiple defaultValue={['mobile']} readOnly clearable />
      </Field>
      <Field className="w-64 max-w-full" invalid>
        <FieldLabel>Required team</FieldLabel>
        <TreeSelect nodes={nodes} />
        <FieldError match>Select a team.</FieldError>
      </Field>
      <Field className="w-64 max-w-full">
        <FieldLabel>Long selections</FieldLabel>
        <TreeSelect
          nodes={[{ value: 'long', label: 'International product research and accessibility team' }, ...nodes]}
          multiple
          defaultValue={['long', 'web', 'frontend', 'infrastructure']}
          clearable
        />
      </Field>
      <Field className="w-64 max-w-full">
        <FieldLabel>Empty</FieldLabel>
        <TreeSelect nodes={[]} />
      </Field>
    </div>
  ),
};

function CustomRenderingExample() {
  const [value, setValue] = useState(['research']);
  return (
    <Field className="w-80 max-w-full">
      <FieldLabel>Project teams</FieldLabel>
      <TreeSelect
        nodes={nodes}
        multiple
        value={value}
        onValueChange={setValue}
        defaultExpandAll
        clearable
        renderTag={({ node, disabled, onRemove }) => (
          <Badge className="max-w-full gap-1">
            <span className="truncate">{node.label}</span>
            <button
              type="button"
              disabled={disabled}
              onClick={onRemove}
              aria-label={`Remove ${node.label}`}
              className="rounded-sm px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              ×
            </button>
          </Badge>
        )}
        renderPopup={(content) => (
          <>
            <p className="px-3 pt-3 text-xs text-muted-foreground">Select teams for this project.</p>
            {content}
            <div className="flex gap-2 border-t border-border p-2">
              <Button size="sm" variant="ghost" onClick={() => setValue(['web', 'frontend'])}>
                Use suggested
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setValue([])}>
                Reset
              </Button>
            </div>
          </>
        )}
      />
    </Field>
  );
}
export const CustomRendering: Story = { render: () => <CustomRenderingExample /> };

export const Interactions: Story = {
  render: () => (
    <Field className="w-80 max-w-full">
      <FieldLabel>Team</FieldLabel>
      <TreeSelect nodes={nodes} clearable />
    </Field>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Team' });
    await userEvent.click(trigger);
    await userEvent.type(await body.findByRole('textbox', { name: 'Search options' }), 'frontend');
    await expect(await body.findByRole('treeitem', { name: 'Engineering' })).toBeVisible();
    await userEvent.click(await body.findByRole('treeitem', { name: 'Frontend' }));
    await expect(trigger).toHaveTextContent('Frontend');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(trigger).toHaveTextContent('Select options');
  },
};
