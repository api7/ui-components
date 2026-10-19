import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { z } from 'zod';
import { SelectItem } from '@api7/ui-components';
import { useAppForm } from '@api7/ui-components/form';

interface RouteFormValues {
  name: string;
  description: string;
  port: number | null;
  protocol: string | null;
  labels: string[];
  enabled: boolean;
  publishAt: Date | undefined;
  agree: boolean;
  scheme: string | null;
}

interface CreateRouteFormProps {
  disabled: boolean;
  onSubmit: (args: { value: RouteFormValues }) => void | Promise<void>;
}

function CreateRouteForm({ disabled, onSubmit }: CreateRouteFormProps) {
  const form = useAppForm({
    defaultValues: {
      name: '',
      description: '',
      port: null,
      protocol: null,
      labels: [],
      enabled: false,
      publishAt: undefined,
      agree: false,
      scheme: null,
    } as RouteFormValues,
    onSubmit: async ({ value }) => {
      await onSubmit({ value });
    },
  });

  return (
    <form
      noValidate
      className="flex max-w-md flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="name" validators={{ onChange: z.string().min(1, 'Name is required') }}>
        {(field) => <field.TextField label="Name" disabled={disabled} />}
      </form.AppField>
      <form.AppField name="description">
        {(field) => <field.TextareaField label="Description" optional disabled={disabled} />}
      </form.AppField>
      <form.AppField name="port" validators={{ onChange: z.number({ error: 'Port is required' }) }}>
        {(field) => <field.NumberField label="Port" disabled={disabled} />}
      </form.AppField>
      <form.AppField
        name="protocol"
        validators={{ onChange: z.enum(['http', 'https', 'grpc'], { error: 'Protocol is required' }) }}
      >
        {(field) => (
          <field.SelectField
            label="Protocol"
            items={{ http: 'HTTP', https: 'HTTPS', grpc: 'gRPC' }}
            disabled={disabled}
          >
            <SelectItem value="http">HTTP</SelectItem>
            <SelectItem value="https">HTTPS</SelectItem>
            <SelectItem value="grpc">gRPC</SelectItem>
          </field.SelectField>
        )}
      </form.AppField>
      <form.AppField name="labels">
        {(field) => (
          <field.ComboboxField
            label="Labels"
            optional
            items={['production', 'staging', 'internal', 'public']}
            multiple
            placeholder="Add labels"
            disabled={disabled}
          />
        )}
      </form.AppField>
      <form.AppField name="enabled">
        {(field) => <field.SwitchField label="Enabled" disabled={disabled} />}
      </form.AppField>
      <form.AppField name="publishAt">
        {(field) => <field.DatePickerField label="Publish at" optional showTime disabled={disabled} />}
      </form.AppField>
      <form.AppField name="agree" validators={{ onChange: z.literal(true, { error: 'You must accept' }) }}>
        {(field) => <field.CheckboxField label="I have reviewed the configuration" disabled={disabled} />}
      </form.AppField>
      <form.AppField name="scheme" validators={{ onChange: z.string({ error: 'Choose a scheme' }) }}>
        {(field) => (
          <field.RadioGroupField
            label="Scheme"
            options={[
              { value: 'http', label: 'HTTP' },
              { value: 'https', label: 'HTTPS' },
            ]}
            disabled={disabled}
          />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Create route</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

const meta = {
  title: 'Form',
  render: (args) => <CreateRouteForm disabled={args.disabled} onSubmit={args.onSubmit} />,
  args: {
    disabled: false,
    onSubmit: fn(),
  },
  argTypes: {
    disabled: { control: 'boolean', description: 'Disables every field in the form.' },
    onSubmit: { control: false, description: 'Called with the full form value on submit.' },
  },
} satisfies Meta<CreateRouteFormProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function DefaultTextField() {
  const form = useAppForm({ defaultValues: { name: '' } });
  return (
    <form.AppField name="name">{(field) => <field.TextField label="Default" />}</form.AppField>
  );
}

function DescriptionTextField() {
  const form = useAppForm({ defaultValues: { name: '' } });
  return (
    <form.AppField name="name">
      {(field) => <field.TextField label="With description" description="Shown to other users." />}
    </form.AppField>
  );
}

function OptionalTextField() {
  const form = useAppForm({ defaultValues: { name: '' } });
  return (
    <form.AppField name="name">{(field) => <field.TextField label="Optional" optional />}</form.AppField>
  );
}

function LabelTooltipTextField() {
  const form = useAppForm({ defaultValues: { name: '' } });
  return (
    <form.AppField name="name">
      {(field) => <field.TextField label="Label tooltip" labelTooltip="Used for display only." />}
    </form.AppField>
  );
}

function InvalidTextField() {
  const form = useAppForm({ defaultValues: { name: '' } });
  return (
    <form.AppField
      name="name"
      defaultMeta={{ isTouched: true }}
      validators={{ onMount: z.string().min(1, 'Name is required') }}
    >
      {(field) => <field.TextField label="Invalid" />}
    </form.AppField>
  );
}

function DisabledTextField() {
  const form = useAppForm({ defaultValues: { name: 'api7' } });
  return (
    <form.AppField name="name">
      {(field) => <field.TextField label="Disabled" disabled />}
    </form.AppField>
  );
}

export const Variants: Story = {
  parameters: {
    controls: { disable: true },
  },
  render: () => (
    <div className="flex flex-wrap gap-16 p-16">
      <div className="w-56">
        <DefaultTextField />
      </div>
      <div className="w-56">
        <DescriptionTextField />
      </div>
      <div className="w-56">
        <OptionalTextField />
      </div>
      <div className="w-56">
        <LabelTooltipTextField />
      </div>
      <div className="w-56">
        <InvalidTextField />
      </div>
      <div className="w-56">
        <DisabledTextField />
      </div>
    </div>
  ),
};

export const Interactions: Story = {
  play: async ({ canvas, canvasElement, userEvent, step, args }) => {
    const body = within(canvasElement.ownerDocument.body);

    await step('Submitting the empty form shows a required error for every required field', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Create route' }));
      await expect(canvas.findByText('Name is required')).resolves.toBeVisible();
      await expect(canvas.findByText('Port is required')).resolves.toBeVisible();
      await expect(canvas.findByText('Protocol is required')).resolves.toBeVisible();
      await expect(canvas.findByText('You must accept')).resolves.toBeVisible();
      await expect(canvas.findByText('Choose a scheme')).resolves.toBeVisible();
      expect(args.onSubmit).not.toHaveBeenCalled();
    });

    await step('Filling the required fields clears the errors', async () => {
      await userEvent.type(canvas.getByRole('textbox', { name: 'Name' }), 'api7-route');
      await userEvent.type(canvas.getByRole('textbox', { name: 'Port' }), '8080');

      await userEvent.click(canvas.getByRole('combobox', { name: 'Protocol' }));
      await userEvent.click(body.getByRole('option', { name: 'HTTP' }));

      await userEvent.click(canvas.getByRole('checkbox', { name: 'I have reviewed the configuration' }));
      await userEvent.click(canvas.getByRole('radio', { name: 'HTTP' }));

      expect(canvas.queryByText('Name is required')).toBeNull();
      expect(canvas.queryByText('Port is required')).toBeNull();
      expect(canvas.queryByText('Protocol is required')).toBeNull();
      expect(canvas.queryByText('You must accept')).toBeNull();
      expect(canvas.queryByText('Choose a scheme')).toBeNull();
    });

    await step('Submitting calls onSubmit with the full value object', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Create route' }));
      await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(1));
      expect(args.onSubmit).toHaveBeenCalledWith({
        value: {
          name: 'api7-route',
          description: '',
          port: 8080,
          protocol: 'http',
          labels: [],
          enabled: false,
          publishAt: undefined,
          agree: true,
          scheme: 'http',
        },
      });
    });
  },
};
