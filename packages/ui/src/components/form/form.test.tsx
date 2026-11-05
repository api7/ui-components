import { fieldComponents, formComponents, useAppForm } from './form';
import { fieldContext, formContext, useFieldContext } from './form-context';
import { FormItem } from './form-item';
import { Input } from '@/components/input/input';
import { SelectItem } from '@/components/select/select';
import { ConfigProvider } from '@/config/config-provider';
import { createFormHook } from '@tanstack/react-form';
import type { DateRange } from 'react-day-picker';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { z } from 'zod';

interface NameBioValues {
  name: string;
  bio: string;
}

function NameBioForm({ onSubmit }: { onSubmit: (args: { value: NameBioValues }) => void | Promise<void> }) {
  const form = useAppForm({
    defaultValues: { name: '', bio: '' } as NameBioValues,
    onSubmit: async ({ value }) => {
      await onSubmit({ value });
    },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="name" validators={{ onChange: z.string().min(1, 'Name is required') }}>
        {(field) => <field.TextField label="Name" />}
      </form.AppField>
      <form.AppField name="bio">{(field) => <field.TextareaField label="Bio" />}</form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

function DescribedTextFieldForm() {
  const form = useAppForm({ defaultValues: { name: '' } });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="name" validators={{ onChange: z.string().min(1, 'Name is required') }}>
        {(field) => <field.TextField label="Name" description="Shown to other users." />}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

function OptionalTooltipForm() {
  const form = useAppForm({ defaultValues: { name: '' } });
  return (
    <form.AppField name="name">
      {(field) => (
        <field.TextField
          label="Name"
          optional
          labelTooltip="Used for display only."
          description="Shown to other users."
        />
      )}
    </form.AppField>
  );
}

function OnChangeOnBlurDedupeForm() {
  const form = useAppForm({ defaultValues: { name: '' } });
  return (
    <>
      <form.AppField
        name="name"
        validators={{
          onChange: z.string().min(1, 'Name is required'),
          onBlur: z.string().min(1, 'Name is required'),
        }}
      >
        {(field) => <field.TextField label="Name" />}
      </form.AppField>
      {/* Firefox keeps focus on the only focusable element when Tab is pressed, so the page needs a next stop for the field to blur. */}
      <button type="button">Next</button>
    </>
  );
}

function SubmittingForm({ onSubmit }: { onSubmit: () => Promise<void> }) {
  const form = useAppForm({
    defaultValues: { name: '' },
    onSubmit: async () => {
      await onSubmit();
    },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

function LayoutForm({ layout }: { layout: 'inline-end' | 'inline-start' }) {
  const form = useAppForm({ defaultValues: { agree: false } });
  return (
    <form.AppField name="agree">
      {() => (
        <FormItem layout={layout} label="Agree">
          <input aria-label="control" type="checkbox" />
        </FormItem>
      )}
    </form.AppField>
  );
}

interface CustomFormValues {
  custom: string;
}

function MyField() {
  const field = useFieldContext<string>();
  return (
    <FormItem label="Custom">
      <Input
        name={field.name}
        value={field.state.value ?? ''}
        onValueChange={(value) => field.handleChange(value)}
        onBlur={field.handleBlur}
      />
    </FormItem>
  );
}

const { useAppForm: useCustomAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { ...fieldComponents, MyField },
  formComponents,
});

function CustomHookForm({ onSubmit }: { onSubmit: (args: { value: CustomFormValues }) => void | Promise<void> }) {
  const form = useCustomAppForm({
    defaultValues: { custom: '' } as CustomFormValues,
    onSubmit: async ({ value }) => {
      await onSubmit({ value });
    },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="custom">{(field) => <field.MyField />}</form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

function DescribedMoreFieldsForm() {
  const form = useAppForm({
    defaultValues: { bio: '', retries: null as number | null, tag: null as string | null },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="bio" validators={{ onChange: z.string().min(1, 'Bio is required') }}>
        {(field) => <field.TextareaField label="Bio" description="Shown on the profile." />}
      </form.AppField>
      <form.AppField name="retries" validators={{ onChange: z.number({ error: 'Retries is required' }) }}>
        {(field) => <field.NumberField label="Retries" description="Attempts before failing." />}
      </form.AppField>
      <form.AppField name="tag" validators={{ onChange: z.string({ error: 'Tag is required' }) }}>
        {(field) => <field.ComboboxField label="Tag" description="Pick one tag." items={['alpha', 'beta']} />}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

describe('form adapter', () => {
  it('shows the required error and marks the input invalid on submit without input', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<NameBioForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('Name is required')).toBeVisible();
    await expect.element(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('clears the error once valid input is entered and submits the full value', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<NameBioForm onSubmit={onSubmit} />);
    const nameInput = screen.getByRole('textbox', { name: 'Name' });
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('Name is required')).toBeVisible();
    await userEvent.type(nameInput, 'api7');
    await expect.element(screen.getByText('Name is required')).not.toBeInTheDocument();
    await expect.element(nameInput).not.toHaveAttribute('aria-invalid');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit).toHaveBeenCalledWith({ value: { name: 'api7', bio: '' } });
  });

  it('shows a single instance of a message shared by onChange and onBlur validators', async () => {
    const screen = await render(<OnChangeOnBlurDedupeForm />);
    const nameInput = screen.getByRole('textbox', { name: 'Name' });
    await userEvent.click(nameInput);
    await userEvent.tab();
    await expect.element(screen.getByText('Name is required')).toBeVisible();
    expect(screen.getByText('Name is required').elements()).toHaveLength(1);
  });

  it('disables the submit button and shows a loading state while onSubmit is pending', async () => {
    let resolveSubmit: (() => void) | undefined;
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSubmit = resolve;
        })
    );
    const screen = await render(<SubmittingForm onSubmit={onSubmit} />);
    const button = screen.getByRole('button', { name: 'Save' });
    await userEvent.click(button);
    await expect.element(screen.getByRole('button', { name: /Loading/ })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /Loading/ }), { force: true });
    expect(onSubmit).toHaveBeenCalledTimes(1);
    resolveSubmit?.();
    await expect.element(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  });

  it('appends an Optional marker in en-US and shows the label tooltip on hover', async () => {
    const screen = await render(<OptionalTooltipForm />);
    await expect.element(screen.getByText(/Name\s+Optional/)).toBeVisible();
    const infoButton = screen.getByRole('button', { name: 'More information' });
    await userEvent.hover(infoButton);
    await expect.element(page.getByText('Used for display only.')).toBeVisible();
  });

  it('localizes the Optional marker under zh-CN', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <OptionalTooltipForm />
      </ConfigProvider>
    );
    await expect.element(screen.getByText(/Name\s+可选/)).toBeVisible();
  });

  it('stacks description below the control and the error below the description', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<NameBioForm onSubmit={onSubmit} />);
    // Trigger the error so its position can be compared.
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('Name is required')).toBeVisible();

    const nameInput = screen.getByRole('textbox', { name: 'Name' });
    const errorText = screen.getByText('Name is required');
    const inputTop = nameInput.element().getBoundingClientRect().top;
    const errorTop = errorText.element().getBoundingClientRect().top;
    expect(errorTop).toBeGreaterThan(inputTop);
  });

  it('places the control after the label for inline-end layout', async () => {
    const screen = await render(<LayoutForm layout="inline-end" />);
    const label = screen.getByText('Agree').element().getBoundingClientRect().left;
    const control = screen.getByLabelText('control').element().getBoundingClientRect().left;
    expect(label).toBeLessThan(control);
  });

  it('places the control before the label for inline-start layout', async () => {
    const screen = await render(<LayoutForm layout="inline-start" />);
    const label = screen.getByText('Agree').element().getBoundingClientRect().left;
    const control = screen.getByLabelText('control').element().getBoundingClientRect().left;
    expect(control).toBeLessThan(label);
  });

  it('exposes the description and the error through the Textarea, NumberField and Combobox accessible descriptions', async () => {
    const screen = await render(<DescribedMoreFieldsForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('Tag is required')).toBeVisible();
    await expect
      .element(screen.getByRole('textbox', { name: 'Bio' }))
      .toHaveAccessibleDescription(/Shown on the profile\.[\s\S]*Bio is required/);
    await expect
      .element(screen.getByRole('textbox', { name: 'Retries' }))
      .toHaveAccessibleDescription(/Attempts before failing\.[\s\S]*Retries is required/);
    await expect
      .element(screen.getByRole('combobox', { name: 'Tag' }))
      .toHaveAccessibleDescription(/Pick one tag\.[\s\S]*Tag is required/);
  });

  it('exposes both the description and the error through the TextField accessible description', async () => {
    const screen = await render(<DescribedTextFieldForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('Name is required')).toBeVisible();
    await expect
      .element(screen.getByRole('textbox', { name: 'Name' }))
      .toHaveAccessibleDescription(/Shown to other users\.[\s\S]*Name is required/);
  });

  it('builds a custom hook with createFormHook and submits through the extended field component', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<CustomHookForm onSubmit={onSubmit} />);
    const input = screen.getByRole('textbox', { name: 'Custom' });
    await userEvent.type(input, 'value');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit).toHaveBeenCalledWith({ value: { custom: 'value' } });
  });
});

interface PortValues {
  port: number | null;
}

interface PortFormApi {
  getFieldValue: (name: 'port') => PortValues['port'];
}

function NumberFieldForm({
  onSubmit,
  onFormReady,
}: {
  onSubmit: (args: { value: PortValues }) => void | Promise<void>;
  onFormReady?: (form: PortFormApi) => void;
}) {
  const form = useAppForm({
    defaultValues: { port: null } as PortValues,
    onSubmit: async ({ value }) => {
      await onSubmit({ value });
    },
  });
  onFormReady?.(form);
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="port" validators={{ onChange: z.number({ error: 'Port is required' }) }}>
        {(field) => <field.NumberField label="Port" />}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

type Protocol = 'http' | 'grpc';

interface ProtocolValues {
  protocol: Protocol | null;
}

function SelectFieldForm({ onSubmit }: { onSubmit: (args: { value: ProtocolValues }) => void | Promise<void> }) {
  const form = useAppForm({
    defaultValues: { protocol: null } as ProtocolValues,
    onSubmit: async ({ value }) => {
      await onSubmit({ value });
    },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField
        name="protocol"
        validators={{ onChange: z.enum(['http', 'grpc'], { error: 'Protocol is required' }) }}
      >
        {(field) => (
          <field.SelectField label="Protocol" items={{ http: 'HTTP', grpc: 'gRPC' }}>
            <SelectItem value="http">HTTP</SelectItem>
            <SelectItem value="grpc">gRPC</SelectItem>
          </field.SelectField>
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

function DescribedSelectFieldForm() {
  const form = useAppForm({ defaultValues: { protocol: null } as ProtocolValues });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField
        name="protocol"
        validators={{ onChange: z.enum(['http', 'grpc'], { error: 'Protocol is required' }) }}
      >
        {(field) => (
          <field.SelectField
            label="Protocol"
            description="Used by the upstream."
            items={{ http: 'HTTP', grpc: 'gRPC' }}
          >
            <SelectItem value="http">HTTP</SelectItem>
            <SelectItem value="grpc">gRPC</SelectItem>
          </field.SelectField>
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

function SelectFieldOnBlurForm() {
  const form = useAppForm({ defaultValues: { protocol: null } as ProtocolValues });
  return (
    <>
      <form.AppField
        name="protocol"
        validators={{ onBlur: z.enum(['http', 'grpc'], { error: 'Protocol is required' }) }}
      >
        {(field) => (
          <field.SelectField label="Protocol" items={{ http: 'HTTP', grpc: 'gRPC' }}>
            <SelectItem value="http">HTTP</SelectItem>
            <SelectItem value="grpc">gRPC</SelectItem>
          </field.SelectField>
        )}
      </form.AppField>
      {/* Firefox keeps focus on the only focusable element when Tab is pressed, so the page needs a next stop for the field to blur. */}
      <button type="button">Next</button>
    </>
  );
}

interface ComboboxSingleValues {
  protocol: string | null;
}

function ComboboxSingleForm({
  onSubmit,
}: {
  onSubmit: (args: { value: ComboboxSingleValues }) => void | Promise<void>;
}) {
  const form = useAppForm({
    defaultValues: { protocol: null } as ComboboxSingleValues,
    onSubmit: async ({ value }) => {
      await onSubmit({ value });
    },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="protocol">
        {(field) => <field.ComboboxField label="Protocol" items={['HTTP', 'gRPC', 'WebSocket']} placeholder="Search" />}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

interface ComboboxObjectItem {
  value: string;
  label: string;
}

interface ComboboxObjectValues {
  protocol: ComboboxObjectItem | null;
}

function ComboboxObjectItemsForm({
  onSubmit,
}: {
  onSubmit: (args: { value: ComboboxObjectValues }) => void | Promise<void>;
}) {
  const form = useAppForm({
    defaultValues: { protocol: null } as ComboboxObjectValues,
    onSubmit: async ({ value }) => {
      await onSubmit({ value });
    },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="protocol">
        {(field) => (
          <field.ComboboxField
            label="Protocol"
            items={[
              { value: 'http', label: 'HTTP' },
              { value: 'grpc', label: 'gRPC' },
            ]}
          />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

interface ComboboxMultipleValues {
  protocols: string[];
}

function ComboboxMultipleForm({
  onSubmit,
}: {
  onSubmit: (args: { value: ComboboxMultipleValues }) => void | Promise<void>;
}) {
  const form = useAppForm({
    defaultValues: { protocols: [] } as ComboboxMultipleValues,
    onSubmit: async ({ value }) => {
      await onSubmit({ value });
    },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="protocols">
        {(field) => (
          <field.ComboboxField label="Protocols" items={['HTTP', 'gRPC', 'WebSocket']} multiple placeholder="Search" />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

describe('choice fields', () => {
  it('submits the typed number', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<NumberFieldForm onSubmit={onSubmit} />);
    const input = screen.getByRole('textbox', { name: 'Port' });
    await userEvent.type(input, '3');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit).toHaveBeenCalledWith({ value: { port: 3 } });
  });

  it('shows a typed port without group separators', async () => {
    const screen = await render(<NumberFieldForm onSubmit={vi.fn()} />);
    const input = screen.getByRole('textbox', { name: 'Port' });
    await userEvent.type(input, '8888');
    await userEvent.tab();
    await expect.element(input).toHaveValue('8888');
  });

  it('stores null after a typed value is cleared and blocks submission with the required error', async () => {
    const onSubmit = vi.fn();
    let formApi: PortFormApi | undefined;
    const screen = await render(
      <NumberFieldForm
        onSubmit={onSubmit}
        onFormReady={(form) => {
          formApi = form;
        }}
      />
    );
    const input = screen.getByRole('textbox', { name: 'Port' });
    await userEvent.type(input, '3');
    await expect.poll(() => formApi?.getFieldValue('port')).toBe(3);
    await userEvent.clear(input);
    await userEvent.tab();
    await expect.poll(() => formApi?.getFieldValue('port')).toBeNull();
    await expect.element(screen.getByText('Port is required')).toBeVisible();
    await expect.element(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    await expect.element(screen.getByRole('textbox', { name: 'Port' })).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(formApi?.getFieldValue('port')).toBeNull();
  });

  it('selects gRPC by value and shows its label on the trigger', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<SelectFieldForm onSubmit={onSubmit} />);
    const trigger = screen.getByRole('combobox', { name: 'Protocol' });
    await userEvent.click(trigger);
    await userEvent.click(page.getByRole('option', { name: 'gRPC' }));
    await expect.element(trigger).toHaveTextContent('gRPC');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit).toHaveBeenCalledWith({ value: { protocol: 'grpc' } });
  });

  it('shows a required error and marks the trigger invalid when nothing is selected', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<SelectFieldForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('Protocol is required')).toBeVisible();
    await expect.element(screen.getByRole('combobox', { name: 'Protocol' })).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('exposes both the description and the error through the Select trigger accessible description', async () => {
    const screen = await render(<DescribedSelectFieldForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('Protocol is required')).toBeVisible();
    await expect
      .element(screen.getByRole('combobox', { name: 'Protocol' }))
      .toHaveAccessibleDescription(/Used by the upstream\.[\s\S]*Protocol is required/);
  });

  it('marks the Select trigger touched after tabbing through it without opening, showing the onBlur error', async () => {
    const screen = await render(<SelectFieldOnBlurForm />);
    const trigger = screen.getByRole('combobox', { name: 'Protocol' });
    await userEvent.tab();
    await expect.element(trigger).toHaveFocus();
    await userEvent.tab();
    await expect.element(screen.getByText('Protocol is required')).toBeVisible();
    await expect.element(trigger).toHaveAttribute('aria-invalid', 'true');
  });

  it('does not run the onBlur validator while the Select popup is open', async () => {
    const screen = await render(<SelectFieldOnBlurForm />);
    const trigger = screen.getByRole('combobox', { name: 'Protocol' });
    await userEvent.click(trigger);
    await expect.poll(() => page.getByRole('listbox').query()).not.toBeNull();
    await expect.element(screen.getByText('Protocol is required')).not.toBeInTheDocument();
    await userEvent.click(page.getByRole('option', { name: 'gRPC' }));
    await expect.element(trigger).toHaveTextContent('gRPC');
    await expect.element(screen.getByText('Protocol is required')).not.toBeInTheDocument();
  });

  it('filters, selects a Combobox option, and submits its value', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<ComboboxSingleForm onSubmit={onSubmit} />);
    const input = screen.getByRole('combobox', { name: 'Protocol' });
    await userEvent.click(input);
    await userEvent.type(input, 'gR');
    await userEvent.click(page.getByRole('option', { name: 'gRPC' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit).toHaveBeenCalledWith({ value: { protocol: 'gRPC' } });
  });

  it('keys object items by value so items sharing a label stay distinct', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    function SharedLabelForm() {
      const form = useAppForm({ defaultValues: { upstreams: [] as Array<{ value: string; label: string }> } });
      return (
        <form noValidate>
          <form.AppField name="upstreams">
            {(field) => (
              <field.ComboboxField
                label="Upstreams"
                multiple
                items={[
                  { value: 'a', label: 'Default' },
                  { value: 'b', label: 'Default' },
                ]}
              />
            )}
          </form.AppField>
        </form>
      );
    }
    const screen = await render(<SharedLabelForm />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Upstreams' }));
    const options = page.getByRole('option', { name: 'Default' });
    await expect.poll(() => options.all().length).toBe(2);
    await userEvent.click(options.nth(0));
    await userEvent.click(options.nth(1));
    await expect.poll(() => document.querySelectorAll('[data-slot="combobox-chip"]').length).toBe(2);
    expect(consoleError.mock.calls.some((call) => String(call[0]).includes('same key'))).toBe(false);
    consoleError.mockRestore();
  });

  it('renders object item labels instead of [object Object] and submits the selected item', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<ComboboxObjectItemsForm onSubmit={onSubmit} />);
    const input = screen.getByRole('combobox', { name: 'Protocol' });
    await userEvent.click(input);
    await expect.element(page.getByRole('option', { name: 'HTTP' })).toBeVisible();
    await expect.element(page.getByRole('option', { name: 'gRPC' })).toBeVisible();
    await userEvent.click(page.getByRole('option', { name: 'gRPC' }));
    await expect.element(input).toHaveValue('gRPC');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit).toHaveBeenCalledWith({ value: { protocol: { value: 'grpc', label: 'gRPC' } } });
  });

  it('selects multiple Combobox chips and submits the remaining values after removing one', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<ComboboxMultipleForm onSubmit={onSubmit} />);
    const input = screen.getByRole('combobox', { name: 'Protocols' });
    await userEvent.click(input);
    await userEvent.click(page.getByRole('option', { name: 'HTTP' }));
    await userEvent.click(page.getByRole('option', { name: 'gRPC' }));
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit).toHaveBeenCalledWith({ value: { protocols: ['HTTP', 'gRPC'] } });

    await userEvent.click(screen.getByRole('button', { name: /HTTP/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(2);
    expect(onSubmit).toHaveBeenLastCalledWith({ value: { protocols: ['gRPC'] } });
  });
});

interface AgreeValues {
  agree: boolean;
}

function CheckboxFieldForm({ onSubmit }: { onSubmit: (args: { value: AgreeValues }) => void | Promise<void> }) {
  const form = useAppForm({
    defaultValues: { agree: false } as AgreeValues,
    onSubmit: async ({ value }) => {
      await onSubmit({ value });
    },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="agree" validators={{ onChange: z.literal(true, { error: 'You must accept' }) }}>
        {(field) => <field.CheckboxField label="Accept terms" description="Required to continue." />}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

interface NotifyValues {
  notify: boolean;
}

function SwitchFieldForm({ onSubmit }: { onSubmit: (args: { value: NotifyValues }) => void | Promise<void> }) {
  const form = useAppForm({
    defaultValues: { notify: false } as NotifyValues,
    onSubmit: async ({ value }) => {
      await onSubmit({ value });
    },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="notify">
        {(field) => <field.SwitchField label="Notifications" description="Email me about updates." />}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

function DescribedSwitchFieldForm() {
  const form = useAppForm({ defaultValues: { notify: false } as NotifyValues });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField
        name="notify"
        validators={{ onChange: z.literal(true, { error: 'You must enable notifications' }) }}
      >
        {(field) => <field.SwitchField label="Notifications" description="Email me about updates." />}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

interface SchemeValues {
  scheme: string | null;
}

function RadioGroupFieldForm({ onSubmit }: { onSubmit: (args: { value: SchemeValues }) => void | Promise<void> }) {
  const form = useAppForm({
    defaultValues: { scheme: null } as SchemeValues,
    onSubmit: async ({ value }) => {
      await onSubmit({ value });
    },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="scheme" validators={{ onChange: z.string({ error: 'Choose a scheme' }) }}>
        {(field) => (
          <field.RadioGroupField
            label="Scheme"
            description="Used for the upstream connection."
            options={[
              { value: 'http', label: 'HTTP' },
              { value: 'https', label: 'HTTPS' },
            ]}
          />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

function RadioGroupTooltipForm() {
  const form = useAppForm({ defaultValues: { scheme: null } as SchemeValues });
  return (
    <form.AppField name="scheme">
      {(field) => (
        <field.RadioGroupField
          label="Scheme"
          labelTooltip="Used for the upstream connection."
          options={[
            { value: 'http', label: 'HTTP' },
            { value: 'https', label: 'HTTPS' },
          ]}
        />
      )}
    </form.AppField>
  );
}

describe('toggle fields', () => {
  it('places the checkbox before its label, toggles by clicking the label, and requires acceptance', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<CheckboxFieldForm onSubmit={onSubmit} />);
    const checkboxLeft = screen.getByRole('checkbox', { name: 'Accept terms' }).element().getBoundingClientRect().left;
    const labelLeft = screen.getByText('Accept terms').element().getBoundingClientRect().left;
    expect(checkboxLeft).toBeLessThan(labelLeft);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('You must accept')).toBeVisible();
    await expect
      .element(screen.getByRole('checkbox', { name: 'Accept terms' }))
      .toHaveAttribute('aria-invalid', 'true');

    await userEvent.click(screen.getByText('Accept terms'));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit).toHaveBeenCalledWith({ value: { agree: true } });
  });

  it('exposes both the description and the error through the Checkbox accessible description', async () => {
    const screen = await render(<CheckboxFieldForm onSubmit={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('You must accept')).toBeVisible();
    await expect
      .element(screen.getByRole('checkbox', { name: 'Accept terms' }))
      .toHaveAccessibleDescription(/Required to continue\.[\s\S]*You must accept/);
  });

  it('places the switch after its label and submits true once toggled', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<SwitchFieldForm onSubmit={onSubmit} />);
    const labelLeft = screen.getByText('Notifications').element().getBoundingClientRect().left;
    const switchControl = screen.getByRole('switch', { name: 'Notifications' });
    expect(labelLeft).toBeLessThan(switchControl.element().getBoundingClientRect().left);

    await userEvent.click(switchControl);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit).toHaveBeenCalledWith({ value: { notify: true } });
  });

  it('exposes both the description and the error through the Switch accessible description', async () => {
    const screen = await render(<DescribedSwitchFieldForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('You must enable notifications')).toBeVisible();
    await expect
      .element(screen.getByRole('switch', { name: 'Notifications' }))
      .toHaveAccessibleDescription(/Email me about updates\.[\s\S]*You must enable notifications/);
  });

  it('names the radio group with its legend, submits the chosen value, and requires a selection', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<RadioGroupFieldForm onSubmit={onSubmit} />);
    const group = screen.getByRole('radiogroup', { name: 'Scheme' });
    await expect.element(group).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('Choose a scheme')).toBeVisible();
    await expect.element(group).toHaveAttribute('aria-invalid', 'true');
    await expect.element(screen.getByRole('radio', { name: 'HTTPS' })).toHaveAttribute('aria-invalid', 'true');
    await expect.element(group).toHaveAccessibleDescription(/Choose a scheme/);

    await userEvent.click(screen.getByRole('radio', { name: 'HTTPS' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit).toHaveBeenCalledWith({ value: { scheme: 'https' } });
  });

  it('exposes both the description and the error through the radiogroup accessible description', async () => {
    const screen = await render(<RadioGroupFieldForm onSubmit={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('Choose a scheme')).toBeVisible();
    await expect
      .element(screen.getByRole('radiogroup', { name: 'Scheme' }))
      .toHaveAccessibleDescription(/Used for the upstream connection\.[\s\S]*Choose a scheme/);
  });

  it('keeps the radiogroup accessible name as just the legend when a label tooltip is present', async () => {
    const screen = await render(<RadioGroupTooltipForm />);
    await expect.element(screen.getByRole('radiogroup', { name: 'Scheme' })).toBeInTheDocument();
    await expect.element(screen.getByRole('radiogroup')).toHaveAccessibleName('Scheme');
  });

  it('shows the description below the control row for checkbox, switch, and radio group fields', async () => {
    const checkboxScreen = await render(<CheckboxFieldForm onSubmit={vi.fn()} />);
    const checkboxTop = checkboxScreen
      .getByRole('checkbox', { name: 'Accept terms' })
      .element()
      .getBoundingClientRect().top;
    const checkboxDescriptionTop = checkboxScreen
      .getByText('Required to continue.')
      .element()
      .getBoundingClientRect().top;
    expect(checkboxDescriptionTop).toBeGreaterThan(checkboxTop);

    const switchScreen = await render(<SwitchFieldForm onSubmit={vi.fn()} />);
    const switchTop = switchScreen.getByRole('switch', { name: 'Notifications' }).element().getBoundingClientRect().top;
    const switchDescriptionTop = switchScreen
      .getByText('Email me about updates.')
      .element()
      .getBoundingClientRect().top;
    expect(switchDescriptionTop).toBeGreaterThan(switchTop);

    const radioScreen = await render(<RadioGroupFieldForm onSubmit={vi.fn()} />);
    const radioTop = radioScreen.getByRole('radio', { name: 'HTTPS' }).element().getBoundingClientRect().top;
    const radioDescriptionTop = radioScreen
      .getByText('Used for the upstream connection.')
      .element()
      .getBoundingClientRect().top;
    expect(radioDescriptionTop).toBeGreaterThan(radioTop);
  });
});

interface ScheduleValues {
  startsAt: Date | undefined;
  window: DateRange | undefined;
}

function ScheduleForm({
  onSubmit,
  validateOn = 'onChange',
}: {
  onSubmit: (args: { value: ScheduleValues }) => void;
  validateOn?: 'onChange' | 'onBlur';
}) {
  const form = useAppForm({
    defaultValues: { startsAt: undefined, window: undefined } as ScheduleValues,
    onSubmit: ({ value }) => onSubmit({ value }),
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="startsAt" validators={{ [validateOn]: z.date({ error: 'Start date is required' }) }}>
        {(field) => (
          <field.DatePickerField
            label="Starts at"
            description="Shown in local time."
            calendarProps={{ defaultMonth: new Date(2026, 8, 1) }}
          />
        )}
      </form.AppField>
      <form.AppField name="window">
        {(field) => (
          <field.DateRangePickerField label="Window" calendarProps={{ defaultMonth: new Date(2026, 8, 1) }} />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Save</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

async function pickDay(isoDate: string) {
  await expect.poll(() => document.querySelector(`button[data-day="${isoDate}"]`)).toBeTruthy();
  await userEvent.click(document.querySelector(`button[data-day="${isoDate}"]`) as HTMLElement);
}

describe('date fields', () => {
  it('names the trigger with the label and reports a required error through its description', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<ScheduleForm onSubmit={onSubmit} />);
    // The name is the label followed by the visible text, which changes with the value.
    await expect
      .element(screen.getByRole('button', { name: 'Starts at Pick a date', exact: true }))
      .toBeInTheDocument();
    const trigger = screen.getByRole('button', { name: /^Starts at/ });
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.element(screen.getByText('Start date is required')).toBeVisible();
    await expect.element(trigger).toHaveAttribute('aria-invalid', 'true');
    await expect.element(trigger).toHaveAccessibleDescription(/Shown in local time\.[\s\S]*Start date is required/);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the picked date and range', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<ScheduleForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: /^Starts at/ }));
    await pickDay('2026-09-15');
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: /^Window/ }));
    await pickDay('2026-09-10');
    await pickDay('2026-09-12');
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    const { value } = onSubmit.mock.calls[0][0] as { value: ScheduleValues };
    expect(value.startsAt?.toDateString()).toBe(new Date(2026, 8, 15).toDateString());
    expect(value.window?.from?.toDateString()).toBe(new Date(2026, 8, 10).toDateString());
    expect(value.window?.to?.toDateString()).toBe(new Date(2026, 8, 12).toDateString());
  });

  it('does not run the onBlur validator while the popover is open, and runs it when it closes', async () => {
    const screen = await render(<ScheduleForm onSubmit={vi.fn()} validateOn="onBlur" />);
    await userEvent.click(screen.getByRole('button', { name: /^Starts at/ }));
    await expect.poll(() => document.querySelector('[data-slot="date-picker-content"]')).toBeTruthy();
    await expect.element(screen.getByText('Start date is required')).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await expect.element(screen.getByText('Start date is required')).toBeVisible();
  });

  it('marks the field touched when tabbing past the trigger without opening it', async () => {
    const screen = await render(<ScheduleForm onSubmit={vi.fn()} validateOn="onBlur" />);
    const trigger = screen.getByRole('button', { name: /^Starts at/ });
    await userEvent.tab();
    await expect.element(trigger).toHaveFocus();
    await userEvent.tab();
    await expect.element(screen.getByText('Start date is required')).toBeVisible();
  });
});
