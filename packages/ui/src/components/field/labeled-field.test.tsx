import { FieldLabel } from './field';
import { LabeledField, type LabeledFieldLayout } from './labeled-field';
import { Input } from '@/components/input/input';
import { RadioGroup, RadioGroupItem } from '@/components/radio-group/radio-group';
import { Switch } from '@/components/switch/switch';
import { ConfigProvider } from '@/config/config-provider';
import { Field as FieldPrimitive } from '@base-ui/react/field';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

// Holds the field state in plain React state, the way a form library other than TanStack Form
// (react-hook-form through useController, for example) hands it to LabeledField.
function ExternalStateField() {
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);
  const errors = value ? [] : ['Name is required'];
  return (
    <>
      <LabeledField
        label="Name"
        description="Shown to other users."
        name="name"
        invalid={touched && errors.length > 0}
        touched={touched}
        errors={errors}
      >
        <Input value={value} onValueChange={setValue} onBlur={() => setTouched(true)} />
      </LabeledField>
      {/* Firefox keeps focus on the only focusable element when Tab is pressed, so the page needs a next stop for the field to blur. */}
      <button type="button">Next</button>
    </>
  );
}

function LayoutField({ layout }: { layout: LabeledFieldLayout }) {
  return (
    <LabeledField label="Agree" layout={layout}>
      <Switch aria-label="control" />
    </LabeledField>
  );
}

describe('LabeledField', () => {
  it('labels the control and shows the error only while the field is invalid', async () => {
    const screen = await render(<ExternalStateField />);
    const input = screen.getByRole('textbox', { name: 'Name' });
    await expect.element(input).toHaveAttribute('name', 'name');
    await expect.element(input).not.toHaveAttribute('aria-invalid');
    await expect.element(screen.getByText('Name is required')).not.toBeInTheDocument();

    await userEvent.click(input);
    await userEvent.tab();
    await expect.element(input).toHaveAttribute('aria-invalid', 'true');
    await expect.element(input).toHaveAccessibleDescription(/Shown to other users\.[\s\S]*Name is required/);

    await userEvent.fill(input, 'route-a');
    await expect.element(input).not.toHaveAttribute('aria-invalid');
    await expect.element(screen.getByText('Name is required')).not.toBeInTheDocument();
  });

  it('shows every error message on its own line', async () => {
    const screen = await render(
      <LabeledField label="Name" invalid errors={['Too short', 'Must start with a letter']}>
        <Input />
      </LabeledField>
    );
    await expect
      .element(screen.getByRole('textbox', { name: 'Name' }))
      .toHaveAccessibleDescription(/Too short[\s\S]*Must start with a letter/);
  });

  it('appends the Optional marker and shows the label tooltip on hover', async () => {
    const screen = await render(
      <LabeledField label="Name" optional labelTooltip="Used for display only.">
        <Input />
      </LabeledField>
    );
    await expect.element(screen.getByRole('textbox', { name: /Name\s+Optional/ })).toBeVisible();
    await userEvent.hover(screen.getByRole('button', { name: 'More information' }));
    await expect.element(page.getByText('Used for display only.')).toBeVisible();
  });

  it('localizes the Optional marker under zh-CN', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <LabeledField label="Name" optional>
          <Input />
        </LabeledField>
      </ConfigProvider>
    );
    await expect.element(screen.getByText(/Name\s+可选/)).toBeVisible();
  });

  it('places the control after the label for inline-end layout', async () => {
    const screen = await render(<LayoutField layout="inline-end" />);
    const label = screen.getByText('Agree').element().getBoundingClientRect().left;
    const control = screen.getByLabelText('control').element().getBoundingClientRect().left;
    expect(label).toBeLessThan(control);
  });

  it('places the control before the label for inline-start layout', async () => {
    const screen = await render(<LayoutField layout="inline-start" />);
    const label = screen.getByText('Agree').element().getBoundingClientRect().left;
    const control = screen.getByLabelText('control').element().getBoundingClientRect().left;
    expect(control).toBeLessThan(label);
  });

  it('names a group of controls with a legend', async () => {
    const screen = await render(
      <LabeledField label="Scheme" group invalid errors={['Pick a scheme']}>
        <RadioGroup>
          {['http', 'https'].map((value) => (
            <FieldPrimitive.Item key={value}>
              <FieldLabel>
                <RadioGroupItem value={value} /> {value.toUpperCase()}
              </FieldLabel>
            </FieldPrimitive.Item>
          ))}
        </RadioGroup>
      </LabeledField>
    );
    await expect.element(screen.getByRole('group', { name: 'Scheme' })).toBeVisible();
    await expect.element(screen.getByRole('radio', { name: 'HTTPS' })).toHaveAttribute('aria-invalid', 'true');
    await expect.element(screen.getByText('Pick a scheme')).toBeVisible();
  });
});
