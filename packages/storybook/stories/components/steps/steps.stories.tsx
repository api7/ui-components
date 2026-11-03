import { Button, Field, FieldLabel, Input, Steps, type StepsItem } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileText, Send, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

const items: StepsItem[] = [{ title: 'Details' }, { title: 'Review' }, { title: 'Publish' }];

const meta = {
  title: 'Steps',
  component: Steps,
  args: { items, current: 1, status: 'process', orientation: 'horizontal' },
  argTypes: {
    current: {
      control: { type: 'number', min: 0, max: 3 },
      description: 'Zero-based step index. Use items.length for completion.',
    },
    status: { control: 'select', options: ['wait', 'process', 'finish', 'error'] },
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    onStepChange: {
      control: false,
      description: 'Enables native step buttons. Update current after any validation succeeds.',
    },
  },
  render: (args) => (
    <div className="max-w-2xl">
      <Steps {...args} />
    </div>
  ),
} satisfies Meta<typeof Steps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex max-w-3xl flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-base font-medium">In progress</h2>
        <Steps items={items} current={1} aria-label="Publishing progress" />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-base font-medium">Needs attention</h2>
        <Steps
          items={[items[0], { ...items[1], description: 'Check the required fields.' }, items[2]]}
          current={1}
          status="error"
        />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-base font-medium">Complete</h2>
        <Steps items={items} current={items.length} />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-base font-medium">Custom icons</h2>
        <Steps
          items={[
            { title: 'Details', icon: <FileText /> },
            { title: 'Review', icon: <ShieldCheck /> },
            { title: 'Publish', icon: <Send /> },
          ]}
          current={1}
        />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-base font-medium">Vertical with descriptions</h2>
        <Steps
          orientation="vertical"
          current={1}
          items={[
            { title: 'Details', description: 'Choose a title for your document.' },
            { title: 'Review', description: 'Check the content and sharing settings.' },
            { title: 'Publish', description: 'Make the document available to readers.' },
          ]}
        />
      </section>
    </div>
  ),
  parameters: { controls: { disable: true } },
};

function InteractiveSteps() {
  const [current, setCurrent] = useState(1);
  return (
    <Steps items={[items[0], items[1], { ...items[2], disabled: true }]} current={current} onStepChange={setCurrent} />
  );
}

export const Interactive: Story = {
  render: () => (
    <div className="max-w-2xl">
      <InteractiveSteps />
    </div>
  ),
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Details' }));
    await expect(canvas.getByRole('button', { name: 'Details' })).toHaveAttribute('aria-current', 'step');
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('button', { name: 'Review' })).toHaveAttribute('aria-current', 'step');
    await expect(canvas.getByRole('button', { name: 'Publish' })).toBeDisabled();
  },
};

function DocumentWizard() {
  const [current, setCurrent] = useState(0);
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const complete = current === items.length;

  async function publish() {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setSaving(false);
    setCurrent(items.length);
  }

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <Steps items={items} current={current} aria-label="Document publishing" />
      <div hidden={current !== 0}>
        <Field>
          <FieldLabel>Document title</FieldLabel>
          <Input value={title} onValueChange={setTitle} />
        </Field>
      </div>
      <div hidden={current !== 1}>
        <p>
          Review the title: <strong>{title}</strong>
        </p>
      </div>
      <div hidden={current !== 2}>
        <p>Your document is ready to publish.</p>
      </div>
      {complete ? (
        <p role="status">Document published.</p>
      ) : (
        <div className="flex justify-end gap-2">
          {current > 0 && (
            <Button variant="outline" disabled={saving} onClick={() => setCurrent(current - 1)}>
              Previous
            </Button>
          )}
          {current < items.length - 1 ? (
            <Button disabled={current === 0 && !title.trim()} onClick={() => setCurrent(current + 1)}>
              Next
            </Button>
          ) : (
            <Button loading={saving} onClick={publish}>
              Publish document
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export const Wizard: Story = {
  render: () => <DocumentWizard />,
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Next' })).toBeDisabled();
    await expect(canvas.queryByRole('button', { name: 'Previous' })).not.toBeInTheDocument();
    await userEvent.type(canvas.getByRole('textbox', { name: 'Document title' }), 'Getting started');
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Previous' }));
    await expect(canvas.getByRole('textbox', { name: 'Document title' })).toHaveValue('Getting started');
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Publish document' }));
    await expect(canvas.getByRole('button', { name: /Publish document/ })).toHaveAttribute('aria-busy', 'true');
    await expect(canvas.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Document published.'));
    await expect(canvasElement.querySelector('[aria-current]')).toBeNull();
  },
};
