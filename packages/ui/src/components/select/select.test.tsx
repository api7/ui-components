import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { useState } from 'react';
import { ConfigProvider } from '@/config/config-provider';
import { Field, FieldError, FieldLabel } from '@/components/field/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';

describe('Select', () => {
  it('is labelled by FieldLabel and shows the placeholder before a value is chosen', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>Protocol</FieldLabel>
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
            <SelectItem value="gRPC">gRPC</SelectItem>
          </SelectContent>
        </Select>
      </Field>,
    );
    const trigger = screen.getByRole('combobox', { name: 'Protocol' });
    await expect.element(trigger).toHaveTextContent('Choose a protocol');
  });

  it('opens on click, selects an option, and calls onValueChange', async () => {
    const values: string[] = [];
    const screen = await render(
      <Select onValueChange={(value) => values.push(value as string)}>
        <SelectTrigger>
          <SelectValue placeholder="Choose a protocol" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="HTTP">HTTP</SelectItem>
          <SelectItem value="gRPC">gRPC</SelectItem>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByRole('combobox');
    await userEvent.click(trigger);
    await expect.element(page.getByRole('listbox')).toBeVisible();
    await userEvent.click(page.getByRole('option', { name: 'gRPC' }));
    await expect.element(trigger).toHaveTextContent('gRPC');
    expect(values).toEqual(['gRPC']);
  });

  it('supports keyboard selection from the trigger', async () => {
    const screen = await render(
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Choose a protocol" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="HTTP">HTTP</SelectItem>
          <SelectItem value="gRPC">gRPC</SelectItem>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByRole('combobox');
    trigger.element().focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(page.getByRole('listbox')).toBeVisible();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    await expect.element(trigger).toHaveTextContent('gRPC');
  });

  it('marks the trigger invalid and shows the destructive border when the Field is invalid', async () => {
    const screen = await render(
      <Field invalid>
        <FieldLabel>Protocol</FieldLabel>
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
          </SelectContent>
        </Select>
        <FieldError match>Protocol is required.</FieldError>
      </Field>,
    );
    const trigger = screen.getByRole('combobox', { name: 'Protocol' });
    await expect.element(trigger).toHaveAttribute('aria-invalid', 'true');
    await expect.element(trigger).toHaveClass(/border-destructive/);
  });

  it('selects multiple values when multiple is set', async () => {
    const values: string[][] = [];
    const screen = await render(
      <Select multiple onValueChange={(value) => values.push(value as string[])}>
        <SelectTrigger>
          <SelectValue placeholder="Choose protocols" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="HTTP">HTTP</SelectItem>
          <SelectItem value="gRPC">gRPC</SelectItem>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByRole('combobox');
    await userEvent.click(trigger);
    await userEvent.click(page.getByRole('option', { name: 'HTTP' }));
    await userEvent.click(page.getByRole('option', { name: 'gRPC' }));
    expect(values.at(-1)).toEqual(['HTTP', 'gRPC']);
  });

  it('does not select a disabled item', async () => {
    const values: string[] = [];
    const screen = await render(
      <Select onValueChange={(value) => values.push(value as string)}>
        <SelectTrigger>
          <SelectValue placeholder="Choose a protocol" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="HTTP" disabled>
            HTTP
          </SelectItem>
          <SelectItem value="gRPC">gRPC</SelectItem>
        </SelectContent>
      </Select>,
    );
    await userEvent.click(screen.getByRole('combobox'));
    await page.getByRole('option', { name: 'HTTP' }).click({ force: true });
    await expect.element(page.getByRole('listbox')).toBeVisible();
    expect(values).toEqual([]);
  });

  it('shows the item label instead of the raw value when items is provided', async () => {
    const screen = await render(
      <Select items={{ http: 'HTTP' }} value="http">
        <SelectTrigger>
          <SelectValue placeholder="Choose a protocol" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="http">HTTP</SelectItem>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByRole('combobox');
    await expect.element(trigger).toHaveTextContent('HTTP');
  });

  it('keeps the current selection when onValueChange cancels the change', async () => {
    const screen = await render(
      <Select
        defaultValue="HTTP"
        onValueChange={(value, eventDetails) => {
          if (value === 'gRPC') eventDetails.cancel();
        }}
      >
        <SelectTrigger aria-label="Protocol">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="HTTP">HTTP</SelectItem>
          <SelectItem value="gRPC">gRPC</SelectItem>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByRole('combobox', { name: 'Protocol' });
    await userEvent.click(trigger);
    await userEvent.click(page.getByRole('option', { name: 'gRPC' }));
    await expect.element(trigger).toHaveTextContent('HTTP');
  });

  it('renders a 24px trigger with size="sm"', async () => {
    const screen = await render(
      <Select>
        <SelectTrigger size="sm" aria-label="Page size">
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="10">10</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(screen.getByRole('combobox', { name: 'Page size' }).element().getBoundingClientRect().height).toBe(24);
  });

  describe('clearable', () => {
    it('hides the clear button inside a disabled Field', async () => {
      const screen = await render(
        <Field disabled>
          <FieldLabel>Protocol</FieldLabel>
          <Select clearable defaultValue="HTTP">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="HTTP">HTTP</SelectItem>
            </SelectContent>
          </Select>
        </Field>,
      );
      await expect.element(screen.getByRole('combobox', { name: 'Protocol' })).toHaveAttribute('data-disabled');
      await expect.element(screen.getByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    });

    it('keeps an uncontrolled selection when clearable is toggled', async () => {
      function Harness({ clearable }: { clearable: boolean }) {
        return (
          <Select clearable={clearable}>
            <SelectTrigger aria-label="Protocol">
              <SelectValue placeholder="Choose a protocol" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="HTTP">HTTP</SelectItem>
              <SelectItem value="gRPC">gRPC</SelectItem>
            </SelectContent>
          </Select>
        );
      }
      const screen = await render(<Harness clearable={false} />);
      const trigger = screen.getByRole('combobox', { name: 'Protocol' });
      await userEvent.click(trigger);
      await userEvent.click(page.getByRole('option', { name: 'gRPC' }));
      await expect.element(trigger).toHaveTextContent('gRPC');
      await expect.element(screen.getByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
      await screen.rerender(<Harness clearable />);
      await expect.element(screen.getByRole('combobox', { name: 'Protocol' })).toHaveTextContent('gRPC');
      await expect.element(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
    });

    it('keeps the clear button inside a trigger narrowed by className', async () => {
      // `styles.css` only scans components and lib for utilities, not test files, so the width
      // class here has to be one the library already compiles elsewhere (Popover's `w-72`)
      // rather than an arbitrary one that would only exist in this test.
      const screen = await render(
        <Select clearable defaultValue="HTTP">
          <SelectTrigger className="asu:w-72" aria-label="Protocol">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
          </SelectContent>
        </Select>,
      );
      const trigger = screen.getByRole('combobox', { name: 'Protocol' }).element().getBoundingClientRect();
      const clear = screen.getByRole('button', { name: 'Clear' }).element().getBoundingClientRect();
      expect(trigger.width).toBe(288);
      expect(clear.right).toBeLessThanOrEqual(trigger.right);
      expect(clear.left).toBeGreaterThanOrEqual(trigger.left);
    });

    it('hides the clear button when there is no value', async () => {
      const screen = await render(
        <Select clearable>
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
          </SelectContent>
        </Select>,
      );
      await expect.element(screen.getByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    });

    it('shows the clear button once a value is selected', async () => {
      const screen = await render(
        <Select clearable>
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
          </SelectContent>
        </Select>,
      );
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(page.getByRole('option', { name: 'HTTP' }));
      await expect.element(screen.getByRole('button', { name: 'Clear' })).toBeVisible();
    });

    it('clears the value, calls onValueChange with null, and does not open the popup', async () => {
      const values: (string | null)[] = [];
      const screen = await render(
        <Select clearable defaultValue="HTTP" onValueChange={(value) => values.push(value as string | null)}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
          </SelectContent>
        </Select>,
      );
      const trigger = screen.getByRole('combobox');
      await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
      await expect.element(trigger).toHaveTextContent('Choose a protocol');
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
      expect(values).toEqual([null]);
    });

    it('clears to an empty array when multiple', async () => {
      const values: string[][] = [];
      const screen = await render(
        <Select clearable multiple defaultValue={['HTTP']} onValueChange={(value) => values.push(value as string[])}>
          <SelectTrigger>
            <SelectValue placeholder="Choose protocols" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
          </SelectContent>
        </Select>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
      expect(values).toEqual([[]]);
    });

    it('hides the clear button when the select is disabled', async () => {
      const screen = await render(
        <Select clearable disabled defaultValue="HTTP">
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
          </SelectContent>
        </Select>,
      );
      await expect.element(screen.getByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    });

    it('hides the clear button when the select is read-only', async () => {
      const screen = await render(
        <Select clearable readOnly defaultValue="HTTP">
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
          </SelectContent>
        </Select>,
      );
      await expect.element(screen.getByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    });

    it('moves focus back to the trigger after clearing', async () => {
      const screen = await render(
        <Select clearable defaultValue="HTTP">
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
          </SelectContent>
        </Select>,
      );
      const trigger = screen.getByRole('combobox');
      await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
      await expect.element(trigger).toHaveFocus();
    });

    it('names the clear button from the zh-CN locale', async () => {
      const screen = await render(
        <ConfigProvider locale="zh-CN">
          <Select clearable defaultValue="HTTP">
            <SelectTrigger>
              <SelectValue placeholder="Choose a protocol" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="HTTP">HTTP</SelectItem>
            </SelectContent>
          </Select>
        </ConfigProvider>,
      );
      await expect.element(screen.getByRole('button', { name: '清除' })).toBeVisible();
    });

    it('lets clearLabel override the accessible name', async () => {
      const screen = await render(
        <Select clearable clearLabel="Reset" defaultValue="HTTP">
          <SelectTrigger>
            <SelectValue placeholder="Choose a protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="HTTP">HTTP</SelectItem>
          </SelectContent>
        </Select>,
      );
      await expect.element(screen.getByRole('button', { name: 'Reset' })).toBeVisible();
    });

    it('updates controlled value from selection and clears on button click', async () => {
      function ControlledClearableSelect() {
        const [value, setValue] = useState<string | null>(null);
        return (
          <Select clearable value={value} onValueChange={(v) => setValue(v as string | null)}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a protocol" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="HTTP">HTTP</SelectItem>
              <SelectItem value="gRPC">gRPC</SelectItem>
            </SelectContent>
          </Select>
        );
      }
      const screen = await render(<ControlledClearableSelect />);
      const trigger = screen.getByRole('combobox');
      await expect.element(trigger).toHaveTextContent('Choose a protocol');
      await userEvent.click(trigger);
      await userEvent.click(page.getByRole('option', { name: 'gRPC' }));
      await expect.element(trigger).toHaveTextContent('gRPC');
      await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
      await expect.element(trigger).toHaveTextContent('Choose a protocol');
    });
  });
});
