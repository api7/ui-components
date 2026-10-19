import { createRef, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Field, FieldLabel } from '@/components/field/field';
import { Textarea } from './textarea';

describe('Textarea prop routing', () => {
  it('is still labelled by FieldLabel when given an explicit id', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>Description</FieldLabel>
        <Textarea id="description" />
      </Field>,
    );
    const textarea = screen.getByRole('textbox', { name: 'Description' });
    await expect.element(textarea).toHaveAttribute('id', 'description');
  });

  it('routes disabled to Field.Control so the textarea reports data-disabled and is natively disabled', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>Description</FieldLabel>
        <Textarea disabled />
      </Field>,
    );
    const textarea = screen.container.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea.disabled).toBe(true);
    expect(textarea.getAttribute('data-disabled')).toBe('');
  });

  it('forwards a ref to the underlying textarea element', async () => {
    const ref = createRef<HTMLTextAreaElement>();
    await render(<Textarea ref={ref} aria-label="Notes" />);
    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
  });

  it('keeps its own data-slot when a composing parent supplies its own', async () => {
    const screen = await render(<Textarea aria-label="Notes" data-slot="composed" />);
    const textarea = screen.getByRole('textbox', { name: 'Notes' });
    await expect.element(textarea).toHaveAttribute('data-slot', 'textarea');
  });

  it('resyncs a controlled Textarea programmatically and reports typing through onChange', async () => {
    function Harness() {
      const [value, setValue] = useState('');
      const [lastChange, setLastChange] = useState('');
      return (
        <Field data-testid="field">
          <FieldLabel>Description</FieldLabel>
          <Textarea
            value={value}
            onChange={(event) => {
              setLastChange(event.target.value);
              setValue(event.target.value);
            }}
          />
          <button type="button" onClick={() => setValue('reset from outside')}>
            Reset
          </button>
          <span data-testid="last-change">{lastChange}</span>
        </Field>
      );
    }
    const screen = await render(<Harness />);
    const textarea = screen.getByRole('textbox', { name: 'Description' });
    const field = screen.getByTestId('field');

    // Field.Control (which Input/Textarea wrap) only marks the field "filled" once it
    // sees the value as its own controlled prop, so this attribute exercises the fix
    // rather than just the DOM's own value, which a plain React controlled textarea
    // would update either way.
    await expect.element(field).not.toHaveAttribute('data-filled');

    await screen.getByRole('button', { name: 'Reset' }).click();
    await expect.element(textarea).toHaveValue('reset from outside');
    await expect.element(field).toHaveAttribute('data-filled');

    await textarea.fill('typed value');
    await expect.element(textarea).toHaveValue('typed value');
    await expect.element(screen.getByTestId('last-change')).toHaveTextContent('typed value');
  });

  it('renders a Textarea without a Field and accepts typing', async () => {
    const screen = await render(<Textarea aria-label="Notes" />);
    const textarea = screen.getByRole('textbox', { name: 'Notes' });
    await textarea.fill('some notes');
    await expect.element(textarea).toHaveValue('some notes');
  });
});
