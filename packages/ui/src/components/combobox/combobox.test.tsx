import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxValue,
} from './combobox';
import { Field, FieldError, FieldLabel } from '@/components/field/field';
import { ConfigProvider } from '@/config/config-provider';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

const OPTIONS = ['HTTP', 'gRPC'];

describe('Combobox', () => {
  it('is labelled by FieldLabel', async () => {
    const screen = await render(
      <Field>
        <FieldLabel>Protocol</FieldLabel>
        <Combobox items={OPTIONS}>
          <ComboboxInput placeholder="Search a protocol" />
          <ComboboxContent>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
      </Field>
    );
    const input = screen.getByRole('combobox', { name: 'Protocol' });
    await expect.element(input).toHaveAttribute('placeholder', 'Search a protocol');
  });

  it('filters options as the input value changes', async () => {
    const screen = await render(
      <Combobox items={OPTIONS}>
        <ComboboxInput aria-label="Protocol" />
        <ComboboxContent>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.type(input, 'gR');
    await expect.element(page.getByRole('listbox')).toBeVisible();
    await expect.element(page.getByRole('option', { name: 'gRPC' })).toBeVisible();
    await expect.element(page.getByRole('option', { name: 'HTTP' })).not.toBeInTheDocument();
  });

  it('preserves controlled input, custom filtering, selection, and popup state', async () => {
    const filter = vi.fn((item: string, query: string) => item.endsWith(query));
    const onValueChange = vi.fn();
    function Controlled() {
      const [inputValue, setInputValue] = useState('');
      const [open, setOpen] = useState(false);
      const [value, setValue] = useState<string | null>(null);
      return (
        <Combobox
          items={OPTIONS}
          inputValue={inputValue}
          onInputValueChange={setInputValue}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
          open={open}
          onOpenChange={setOpen}
          filter={filter}
        >
          <ComboboxInput aria-label="Protocol" />
          <ComboboxContent>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
      );
    }
    const screen = await render(<Controlled />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.fill(screen.getByRole('combobox'), 'PC');
    await expect.element(page.getByRole('option', { name: 'gRPC' })).toBeVisible();
    await expect.element(page.getByRole('option', { name: 'HTTP' })).not.toBeInTheDocument();
    expect(filter.mock.calls.some(([item, query]) => item === 'gRPC' && query === 'PC')).toBe(true);
    await userEvent.click(page.getByRole('option', { name: 'gRPC' }));
    expect(onValueChange).toHaveBeenCalledWith('gRPC');
    await expect.element(screen.getByRole('combobox')).toHaveValue('gRPC');
    await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
  });

  it('preserves externally filtered items and default input text', async () => {
    function External({ items }: { items: string[] }) {
      return (
        <Combobox items={OPTIONS} filteredItems={items} defaultInputValue="remote query" defaultOpen>
          <ComboboxInput aria-label="Protocol" />
          <ComboboxContent>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
      );
    }
    const screen = await render(<External items={['gRPC']} />);
    await expect.element(screen.getByRole('combobox')).toHaveValue('remote query');
    await expect.element(page.getByRole('option', { name: 'gRPC' })).toBeVisible();
    await expect.element(page.getByRole('option', { name: 'HTTP' })).not.toBeInTheDocument();
    await screen.rerender(<External items={['HTTP']} />);
    await expect.element(page.getByRole('option', { name: 'HTTP' })).toBeVisible();
    await expect.element(page.getByRole('option', { name: 'gRPC' })).not.toBeInTheDocument();
    await expect.element(page.getByText('Loading options')).not.toBeInTheDocument();
  });

  it('preserves declarative options without an items array', async () => {
    const screen = await render(
      <Combobox defaultOpen>
        <ComboboxInput aria-label="Protocol" />
        <ComboboxContent>
          <ComboboxItem value="HTTP">HTTP</ComboboxItem>
        </ComboboxContent>
      </Combobox>
    );
    await userEvent.click(page.getByRole('option', { name: 'HTTP' }));
    await expect.element(screen.getByRole('combobox')).toHaveValue('HTTP');
  });

  it('shows the empty message when there is no match, overridable by empty prop', async () => {
    const screen = await render(
      <Combobox items={OPTIONS}>
        <ComboboxInput aria-label="Protocol" />
        <ComboboxContent empty={<ComboboxEmpty>No protocols found</ComboboxEmpty>}>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.type(input, 'zzz');
    await expect.element(page.getByText('No protocols found')).toBeVisible();
    const emptyEl = page
      .getByText('No protocols found')
      .element()
      .closest('[data-slot="combobox-empty"]') as HTMLElement;
    const popupEl = emptyEl.parentElement as HTMLElement;
    expect(popupEl).toHaveClass('bg-muted');
  });

  it('gives the Empty element zero height when there are matches', async () => {
    const screen = await render(
      <Combobox items={OPTIONS}>
        <ComboboxInput aria-label="Protocol" />
        <ComboboxContent>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.type(input, 'HTTP');
    await expect.element(page.getByRole('option', { name: 'HTTP' })).toBeVisible();
    const emptyEl = document.querySelector('[data-slot="combobox-empty"]') as HTMLElement;
    await expect.poll(() => emptyEl.getBoundingClientRect().height).toBe(0);
  });

  it('defaults the empty message to the combobox.empty message and localizes it', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN">
        <Combobox items={OPTIONS}>
          <ComboboxInput aria-label="Protocol" />
          <ComboboxContent>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
      </ConfigProvider>
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.type(input, 'zzz');
    await expect.element(page.getByText('无匹配结果')).toBeVisible();
  });

  it('supports keyboard selection', async () => {
    const values: string[] = [];
    const screen = await render(
      <Combobox items={OPTIONS} onValueChange={(value) => values.push(value as string)}>
        <ComboboxInput aria-label="Protocol" />
        <ComboboxContent>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(screen.getByRole('button'));
    await expect.element(page.getByRole('listbox')).toBeVisible();
    input.element().focus();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    expect(values).toEqual(['HTTP']);
  });

  it('clears the value with an accessible Clear button', async () => {
    const values: (string | null)[] = [];
    const screen = await render(
      <Combobox items={OPTIONS} defaultValue="HTTP" onValueChange={(value) => values.push(value)}>
        <ComboboxInput aria-label="Protocol" />
        <ComboboxContent>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(values).toEqual([null]);
  });

  it('marks the input invalid when the Field is invalid', async () => {
    const screen = await render(
      <Field invalid>
        <FieldLabel>Protocol</FieldLabel>
        <Combobox items={OPTIONS}>
          <ComboboxInput />
          <ComboboxContent>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
        <FieldError match>Protocol is required.</FieldError>
      </Field>
    );
    const input = screen.getByRole('combobox', { name: 'Protocol' });
    await expect.element(input).toHaveAttribute('aria-invalid', 'true');
    await expect.element(input).toHaveClass(/border-destructive/);
  });

  it('shows a chip per selected value and removes one on click, in multiple mode', async () => {
    const values: string[][] = [];

    const screen = await render(
      <Combobox items={OPTIONS} multiple onValueChange={(next) => values.push(next as string[])}>
        <ComboboxValue>
          {(value: string[]) => (
            <ComboboxChips>
              {value.map((item) => (
                <ComboboxChip key={item} aria-label={item}>
                  {item}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label="Protocol" />
            </ComboboxChips>
          )}
        </ComboboxValue>
        <ComboboxContent>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    );
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.type(input, 'HTTP');
    await expect.element(page.getByRole('option', { name: 'HTTP' })).toBeVisible();
    await userEvent.click(page.getByRole('option', { name: 'HTTP' }));
    await userEvent.type(input, 'gRPC');
    await expect.element(page.getByRole('option', { name: 'gRPC' })).toBeVisible();
    await userEvent.click(page.getByRole('option', { name: 'gRPC' }));
    expect(values.at(-1)).toEqual(['HTTP', 'gRPC']);

    const chips = screen.container.querySelectorAll('[data-slot="combobox-chip"]');
    expect(chips.length).toBe(2);

    const removeButtons = screen.container.querySelectorAll('[data-slot="combobox-chip-remove"]');
    await userEvent.click(removeButtons[0] as HTMLElement);
    expect(values.at(-1)).toEqual(['gRPC']);
  });

  it('clears all chips with the ComboboxChips clear-all button, in multiple mode', async () => {
    const values: string[][] = [];

    const screen = await render(
      <Combobox items={OPTIONS} multiple defaultValue={OPTIONS} onValueChange={(next) => values.push(next)}>
        <ComboboxValue>
          {(value: string[]) => (
            <ComboboxChips>
              {value.map((item) => (
                <ComboboxChip key={item}>{item}</ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label="Protocol" />
            </ComboboxChips>
          )}
        </ComboboxValue>
        <ComboboxContent>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    );
    expect(screen.container.querySelectorAll('[data-slot="combobox-chip"]').length).toBe(2);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(values.at(-1)).toEqual([]);
    expect(screen.container.querySelectorAll('[data-slot="combobox-chip"]').length).toBe(0);
  });

  it('keeps the clear-all button at the right end of the first row of chips, also when the chips wrap', async () => {
    const many = ['HTTP', 'gRPC', 'WebSocket', 'TCP', 'UDP', 'HTTP/2', 'HTTP/3', 'MQTT'];
    const screen = await render(
      <div style={{ width: 220 }}>
        <Combobox items={many} multiple defaultValue={many}>
          <ComboboxValue>
            {(value: string[]) => (
              <ComboboxChips>
                {value.map((item) => (
                  <ComboboxChip key={item}>{item}</ComboboxChip>
                ))}
                <ComboboxChipsInput aria-label="Protocol" />
              </ComboboxChips>
            )}
          </ComboboxValue>
          <ComboboxContent>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
      </div>
    );
    const group = screen.container.querySelector('[data-slot="combobox-chips-group"]') as HTMLElement;
    const clear = screen.container.querySelector('[data-slot="combobox-chips-clear"]') as HTMLElement;
    const firstChip = screen.container.querySelector('[data-slot="combobox-chip"]') as HTMLElement;
    const g = group.getBoundingClientRect();
    const c = clear.getBoundingClientRect();
    const first = firstChip.getBoundingClientRect();
    // At the right end of the box, not under the chips at the left.
    expect(g.right - c.right).toBeLessThan(16);
    expect(c.left).toBeGreaterThan(g.left + g.width / 2);
    // On the first row, level with the first chip.
    expect(Math.abs(c.top + c.height / 2 - (first.top + first.height / 2))).toBeLessThan(6);
    // The chips wrapped onto several rows, and no chip sits under the button.
    const chips = [...screen.container.querySelectorAll('[data-slot="combobox-chip"]')] as HTMLElement[];
    expect(new Set(chips.map((chip) => Math.round(chip.getBoundingClientRect().top))).size).toBeGreaterThan(1);
    for (const chip of chips) {
      const r = chip.getBoundingClientRect();
      const overlapsRow = r.top < c.bottom && r.bottom > c.top;
      if (overlapsRow) expect(r.right).toBeLessThanOrEqual(c.left + 1);
    }
  });

  it('keeps the clear-all button at the right end with a single chip as well', async () => {
    const screen = await render(
      <div style={{ width: 320 }}>
        <Combobox items={OPTIONS} multiple defaultValue={['HTTP']}>
          <ComboboxValue>
            {(value: string[]) => (
              <ComboboxChips>
                {value.map((item) => (
                  <ComboboxChip key={item}>{item}</ComboboxChip>
                ))}
                <ComboboxChipsInput aria-label="Protocol" />
              </ComboboxChips>
            )}
          </ComboboxValue>
          <ComboboxContent>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
      </div>
    );
    const group = (
      screen.container.querySelector('[data-slot="combobox-chips-group"]') as HTMLElement
    ).getBoundingClientRect();
    const clear = (
      screen.container.querySelector('[data-slot="combobox-chips-clear"]') as HTMLElement
    ).getBoundingClientRect();
    const chip = (screen.container.querySelector('[data-slot="combobox-chip"]') as HTMLElement).getBoundingClientRect();
    expect(group.right - clear.right).toBeLessThan(16);
    expect(Math.abs(clear.top + clear.height / 2 - (chip.top + chip.height / 2))).toBeLessThan(6);
  });

  it('overrides the clear-all button label with clearLabel', async () => {
    const screen = await render(
      <Combobox items={OPTIONS} multiple defaultValue={OPTIONS}>
        <ComboboxValue>
          {(value: string[]) => (
            <ComboboxChips clearLabel="Clear all protocols">
              {value.map((item) => (
                <ComboboxChip key={item}>{item}</ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label="Protocol" />
            </ComboboxChips>
          )}
        </ComboboxValue>
        <ComboboxContent>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    );
    await expect.element(screen.getByRole('button', { name: 'Clear all protocols' })).toBeVisible();
  });

  it('includes the chip label in the default remove button accessible name', async () => {
    const screen = await render(
      <Combobox items={OPTIONS} multiple defaultValue={OPTIONS}>
        <ComboboxValue>
          {(value: string[]) => (
            <ComboboxChips>
              {value.map((item) => (
                <ComboboxChip key={item}>{item}</ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label="Protocol" />
            </ComboboxChips>
          )}
        </ComboboxValue>
        <ComboboxContent>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
    );
    await expect.element(screen.getByRole('button', { name: 'Remove HTTP' })).toBeVisible();
    await expect.element(screen.getByRole('button', { name: 'Remove gRPC' })).toBeVisible();
  });

  it('matches ComboboxInput h-8 height and vertical centering across root font sizes', async () => {
    const screen = await render(
      <div className="flex gap-4">
        <div className="w-64">
          <Combobox items={OPTIONS}>
            <ComboboxInput aria-label="Single" />
            <ComboboxContent>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxContent>
          </Combobox>
        </div>
        <div className="w-64">
          <Combobox items={OPTIONS} multiple>
            <ComboboxValue>
              {(value: string[]) => (
                <ComboboxChips>
                  {value.map((item) => (
                    <ComboboxChip key={item}>{item}</ComboboxChip>
                  ))}
                  <ComboboxChipsInput aria-label="Empty multiple" />
                </ComboboxChips>
              )}
            </ComboboxValue>
            <ComboboxContent>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxContent>
          </Combobox>
        </div>
        <div className="w-64">
          <Combobox items={OPTIONS} multiple defaultValue={['HTTP']}>
            <ComboboxValue>
              {(value: string[]) => (
                <ComboboxChips>
                  {value.map((item) => (
                    <ComboboxChip key={item}>{item}</ComboboxChip>
                  ))}
                  <ComboboxChipsInput aria-label="Single-row multiple" />
                </ComboboxChips>
              )}
            </ComboboxValue>
            <ComboboxContent>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxContent>
          </Combobox>
        </div>
      </div>
    );
    const singleEl = screen.container.querySelector('[data-slot="combobox-input"]') as HTMLElement;
    const groups = [...screen.container.querySelectorAll('[data-slot="combobox-chips-group"]')] as HTMLElement[];
    const chipEl = screen.container.querySelector('[data-slot="combobox-chip"]') as HTMLElement;
    expect(groups).toHaveLength(2);

    const prevFontSize = document.documentElement.style.fontSize;
    try {
      for (const [rootFontSize, expectedHeight] of [
        ['14px', 28],
        ['16px', 32],
        ['20px', 40],
      ] as const) {
        document.documentElement.style.fontSize = rootFontSize;
        const single = singleEl.getBoundingClientRect();
        const emptyGroup = groups[0].getBoundingClientRect();
        const oneChipGroup = groups[1].getBoundingClientRect();
        const chip = chipEl.getBoundingClientRect();
        expect(single.height).toBeCloseTo(expectedHeight, 0);
        expect(emptyGroup.height).toBeCloseTo(expectedHeight, 0);
        expect(oneChipGroup.height).toBeCloseTo(expectedHeight, 0);
        // The chip stays vertically centered inside the group at every root font size.
        const topInset = chip.top - oneChipGroup.top;
        const bottomInset = oneChipGroup.bottom - chip.bottom;
        expect(Math.abs(topInset - bottomInset)).toBeLessThanOrEqual(0.5);
      }
    } finally {
      document.documentElement.style.fontSize = prevFontSize;
    }
  });
});
