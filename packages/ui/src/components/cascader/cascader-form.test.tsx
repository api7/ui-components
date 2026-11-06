import { Cascader, type CascaderOption } from './cascader';
import { Field, FieldError, FieldLabel } from '@/components/field/field';
import { Form } from '@base-ui/react/form';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

const options: readonly CascaderOption[] = [
  { value: 'books', label: 'Books', children: [{ value: 'history', label: 'History' }] },
];
const trigger = () => page.getByRole('combobox');

describe('Cascader forms', () => {
  it('validates the selected path on blur even while the input displays a search query', async () => {
    const validate = vi.fn(() => null);
    await render(
      <>
        <Field validationMode="onBlur" validate={validate}>
          <FieldLabel>Category</FieldLabel>
          <Cascader options={options} defaultValue={['books', 'history']} searchable name="category" />
          <FieldError />
        </Field>
        <button type="button">Next</button>
      </>
    );
    await trigger().fill('hist');
    await expect.element(trigger()).toHaveValue('hist');
    await userEvent.tab();
    expect(validate).toHaveBeenLastCalledWith('["books","history"]', expect.any(Object));
  });

  it('submits the path through Base UI Form using the enclosing Field name', async () => {
    const submit = vi.fn();
    await render(
      <Form onFormSubmit={submit}>
        <Field name="category">
          <FieldLabel>Category</FieldLabel>
          <Cascader options={options} defaultValue={['books', 'history']} />
        </Field>
        <button type="submit">Submit</button>
      </Form>
    );
    await page.getByRole('button', { name: 'Submit' }).click();
    expect(submit.mock.calls[0]?.[0]).toEqual({ category: '["books","history"]' });
  });

  it('inherits the Field name for native submission, including clearing the value', async () => {
    await render(
      <form aria-label="Example">
        <Field name="category">
          <FieldLabel>Category</FieldLabel>
          <Cascader options={options} defaultValue={['books', 'history']} clearable />
        </Field>
      </form>
    );
    const form = page.getByRole('form').element() as HTMLFormElement;
    expect(new FormData(form).getAll('category')).toEqual(['["books","history"]']);
    await page.getByRole('button', { name: 'Clear selection' }).click();
    expect(new FormData(form).getAll('category')).toEqual(['']);
  });

  it.each([false, true])('enforces required against selection with searchable=%s', async (searchable) => {
    const submit = vi.fn((event: React.FormEvent) => event.preventDefault());
    // Suppress native validation tooltips, which can intercept later pointer events in Firefox.
    const invalid = vi.fn((event: React.FormEvent) => event.preventDefault());
    await render(
      <form aria-label="Example" onSubmit={submit} onInvalid={invalid}>
        <Cascader options={options} name="category" required searchable={searchable} clearable />
        <button type="submit">Submit</button>
      </form>
    );
    const form = page.getByRole('form').element() as HTMLFormElement;
    await page.getByRole('button', { name: 'Submit' }).click();
    expect(submit).not.toHaveBeenCalled();
    expect(invalid).toHaveBeenCalledOnce();
    expect(form.checkValidity()).toBe(false);
    await trigger().click();
    if (searchable) {
      await trigger().fill('history');
      expect(form.checkValidity()).toBe(false);
      await page.getByRole('option', { name: 'Books / History', exact: true }).click();
    } else {
      await page.getByRole('option', { name: 'Books', exact: true }).click();
      await page.getByRole('option', { name: 'History', exact: true }).click();
    }
    expect(form.checkValidity()).toBe(true);
    await trigger().click();
    expect(form.checkValidity()).toBe(true);
    await userEvent.keyboard('{Escape}');
    await page.getByRole('button', { name: 'Submit' }).click();
    expect(submit).toHaveBeenCalledOnce();
    await page.getByRole('button', { name: 'Clear selection' }).click();
    expect(form.checkValidity()).toBe(false);
  });

  it('validates and submits through an external form', async () => {
    await render(
      <>
        <form id="external" aria-label="Example" />
        <Cascader options={options} name="category" form="external" required />
      </>
    );
    const form = page.getByRole('form').element() as HTMLFormElement;
    expect(form.checkValidity()).toBe(false);
    await trigger().click();
    await page.getByRole('option', { name: 'Books', exact: true }).click();
    await page.getByRole('option', { name: 'History', exact: true }).click();
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get('category')).toBe('["books","history"]');
  });

  it.each(['disabled', 'readOnly'] as const)('exempts an empty %s control from required validation', async (state) => {
    await render(
      <form aria-label="Example">
        <Cascader options={options} name="category" required {...{ [state]: true }} />
      </form>
    );
    const form = page.getByRole('form').element() as HTMLFormElement;
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get('category')).toBe(state === 'disabled' ? null : '');
  });
});
