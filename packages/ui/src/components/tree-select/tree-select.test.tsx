import { TreeSelect, type TreeSelectNode } from './tree-select';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/field/field';
import { ConfigProvider } from '@/config/config-provider';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

const nodes: TreeSelectNode[] = [
  {
    value: 'fruit',
    label: 'Fruit',
    selectable: false,
    children: [
      { value: 'apple', label: 'Apple' },
      {
        value: 'citrus',
        label: 'Citrus',
        children: [
          { value: 'lemon', label: 'Lemon' },
          { value: 'orange', label: 'Orange', disabled: true },
        ],
      },
    ],
  },
  { value: 'vegetables', label: 'Vegetables', children: [{ value: 'carrot', label: 'Carrot' }] },
  { value: 'archived', label: 'Archived', disabled: true, children: [{ value: 'old', label: 'Old item' }] },
];
const item = (name: string) => page.getByRole('treeitem', { name, exact: true });
const trigger = () => page.getByRole('button', { name: 'Produce', exact: true });
const tree = () => page.getByRole('tree');
function activeText() {
  const id = document.querySelector('[role="tree"]')?.getAttribute('aria-activedescendant');
  return id ? document.getElementById(id)?.getAttribute('aria-label') : undefined;
}

describe('TreeSelect', () => {
  it('selects a nested item, closes, restores focus and clears the value', async () => {
    const change = vi.fn();
    await render(<TreeSelect nodes={nodes} aria-label="Produce" clearable onValueChange={change} />);
    await trigger().click();
    await item('Fruit').click();
    await item('Apple').click();
    expect(change).toHaveBeenLastCalledWith('apple');
    await expect.element(trigger()).toHaveTextContent('Apple');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(trigger()).toHaveFocus();
    await page.getByRole('button', { name: 'Clear', exact: true }).click();
    expect(change).toHaveBeenLastCalledWith(null);
    await expect.element(trigger()).toHaveTextContent('Select options');
  });

  it('navigates hierarchy with arrows, Home, End and typeahead independently of selection', async () => {
    const change = vi.fn();
    await render(<TreeSelect nodes={nodes} aria-label="Produce" searchable={false} onValueChange={change} />);
    await trigger().click();
    await expect.element(tree()).toHaveFocus();
    expect(activeText()).toBe('Fruit');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(activeText()).toBe('Apple');
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowRight}');
    expect(activeText()).toBe('Lemon');
    await userEvent.keyboard('{ArrowLeft}');
    expect(activeText()).toBe('Citrus');
    await userEvent.keyboard('{ArrowLeft}');
    await expect.element(item('Lemon')).not.toBeInTheDocument();
    await userEvent.keyboard('{End}');
    expect(activeText()).toBe('Archived');
    await userEvent.keyboard('{Home}v');
    expect(activeText()).toBe('Vegetables');
    expect(change).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    expect(change).toHaveBeenLastCalledWith('vegetables');
  });

  it('keeps multi-selection independent, removes tags, and clears without opening the popup', async () => {
    const change = vi.fn();
    await render(
      <TreeSelect nodes={nodes} multiple aria-label="Produce" defaultExpandAll clearable onValueChange={change} />
    );
    await trigger().click();
    await item('Citrus').click();
    await item('Apple').click();
    expect(change).toHaveBeenLastCalledWith(['citrus', 'apple']);
    await expect.element(item('Lemon')).toHaveAttribute('aria-selected', 'false');
    await item('Apple').click();
    expect(change).toHaveBeenLastCalledWith(['citrus']);
    await userEvent.keyboard('{Escape}');
    await page.getByRole('button', { name: 'Remove Citrus' }).click();
    expect(change).toHaveBeenLastCalledWith([]);
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await trigger().click();
    await item('Apple').click();
    await item('Lemon').click();
    await userEvent.keyboard('{Escape}');
    await page.getByRole('button', { name: 'Clear', exact: true }).click();
    expect(change).toHaveBeenLastCalledWith([]);
    await expect.element(trigger()).toHaveFocus();
  });

  it('toggles multi-selection with Space and leaves the popup open', async () => {
    const change = vi.fn();
    await render(
      <TreeSelect
        nodes={nodes}
        multiple
        aria-label="Produce"
        searchable={false}
        defaultExpandAll
        onValueChange={change}
      />
    );
    await trigger().click();
    await userEvent.keyboard('{ArrowDown} ');
    expect(change).toHaveBeenLastCalledWith(['apple']);
    await expect.element(tree()).toBeVisible();
    await userEvent.keyboard(' ');
    expect(change).toHaveBeenLastCalledWith([]);
  });

  it('filters case-insensitively, preserves ancestor paths and restores collapsed state after search', async () => {
    await render(<TreeSelect nodes={nodes} aria-label="Produce" />);
    await trigger().click();
    const search = page.getByRole('textbox', { name: 'Search options' });
    await search.fill('LEm');
    await expect.element(item('Fruit')).toBeVisible();
    await expect.element(item('Citrus')).toBeVisible();
    await expect.element(item('Lemon')).toBeVisible();
    await expect.element(item('Apple')).not.toBeInTheDocument();
    await search.fill('Citrus');
    await expect.element(item('Orange')).toBeVisible();
    await search.fill('missing');
    await expect.element(page.getByRole('status')).toHaveTextContent('No results');
    await search.fill('');
    await expect.element(item('Fruit')).toHaveAttribute('aria-expanded', 'false');
    await expect.element(item('Lemon')).not.toBeInTheDocument();
  });

  it('moves from search to results with the keyboard and restores focus on Escape', async () => {
    const change = vi.fn();
    await render(<TreeSelect nodes={nodes} aria-label="Produce" onValueChange={change} />);
    await trigger().click();
    await page.getByRole('textbox').fill('Lemon');
    await userEvent.keyboard('{ArrowUp}');
    await expect.element(tree()).toHaveFocus();
    expect(activeText()).toBe('Lemon');
    await userEvent.keyboard('{Enter}');
    expect(change).toHaveBeenLastCalledWith('lemon');
    await trigger().click();
    await expect.element(page.getByRole('textbox')).toHaveValue('');
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger()).toHaveFocus();
  });

  it('supports controlled value, open, expansion and search without changing rejected values', async () => {
    const change = vi.fn();
    const expand = vi.fn();
    const open = vi.fn();
    const search = vi.fn();
    await render(
      <TreeSelect
        nodes={nodes}
        multiple
        aria-label="Produce"
        value={['apple']}
        open
        expandedValues={[]}
        searchValue=""
        onValueChange={change}
        onOpenChange={open}
        onExpandedValuesChange={expand}
        onSearchValueChange={search}
      />
    );
    await item('Fruit').click();
    expect(expand).toHaveBeenLastCalledWith(['fruit']);
    await expect.element(item('Apple')).not.toBeInTheDocument();
    await item('Vegetables').click();
    expect(change).toHaveBeenLastCalledWith(['apple', 'vegetables']);
    await expect.element(item('Vegetables')).toHaveAttribute('aria-selected', 'false');
    await page.getByRole('textbox').fill('x');
    expect(search).toHaveBeenLastCalledWith('x');
    await expect.element(page.getByRole('textbox')).toHaveValue('');
    await userEvent.keyboard('{Escape}');
    expect(open).toHaveBeenLastCalledWith(false);
    await expect.element(tree()).toBeVisible();
  });

  it('ignores disabled nodes and descendants with both mouse and keyboard', async () => {
    const change = vi.fn();
    await render(
      <TreeSelect nodes={nodes} aria-label="Produce" defaultExpandAll searchable={false} onValueChange={change} />
    );
    await trigger().click();
    await item('Orange').click({ force: true });
    await userEvent.keyboard('{Enter}');
    await item('Old item').click({ force: true });
    await userEvent.keyboard(' ');
    expect(change).not.toHaveBeenCalled();
    await expect.element(item('Old item')).toHaveAttribute('aria-disabled', 'true');
  });

  it.each(['disabled', 'readOnly'] as const)('blocks trigger, tag removal and clear while %s', async (state) => {
    const change = vi.fn();
    await render(
      <TreeSelect
        nodes={nodes}
        multiple
        aria-label="Produce"
        defaultValue={['apple']}
        clearable
        {...{ [state]: true }}
        onValueChange={change}
      />
    );
    await trigger().click({ force: true });
    await page.getByRole('button', { name: 'Remove Apple' }).click({ force: true });
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Clear', exact: true })).not.toBeInTheDocument();
    expect(change).not.toHaveBeenCalled();
  });

  it('inherits Field labels, descriptions, invalid and disabled state', async () => {
    const screen = await render(
      <Field invalid disabled name="produce">
        <FieldLabel>Produce</FieldLabel>
        <FieldDescription>Choose one item.</FieldDescription>
        <TreeSelect nodes={nodes} multiple defaultValue={['apple']} clearable />
        <FieldError match>Required</FieldError>
      </Field>
    );
    await expect.element(trigger()).toBeDisabled();
    await expect.element(trigger()).toHaveAccessibleDescription('Choose one item. Required');
    await expect.element(page.getByRole('button', { name: 'Remove Apple' })).toBeDisabled();
    expect(screen.container.querySelector('[data-slot="tree-select"]')).toHaveAttribute('data-invalid');
    expect(screen.container.querySelector('input[type="hidden"]')).toHaveAttribute('disabled');
  });

  it('submits repeated native form values and accepts controlled resets', async () => {
    function Example() {
      const [value, setValue] = useState(['apple', 'lemon']);
      return (
        <form>
          <TreeSelect
            nodes={nodes}
            multiple
            value={value}
            onValueChange={setValue}
            name="produce"
            aria-label="Produce"
          />
          <button type="button" onClick={() => setValue([])}>
            Reset
          </button>
        </form>
      );
    }
    const screen = await render(<Example />);
    const form = screen.container.querySelector('form')!;
    expect(new FormData(form).getAll('produce')).toEqual(['apple', 'lemon']);
    await page.getByRole('button', { name: 'Reset' }).click();
    expect(new FormData(form).getAll('produce')).toEqual([]);
    await expect.element(trigger()).toHaveTextContent('Select options');
  });

  it('supports custom tags and entirely replaced popup content', async () => {
    function Example() {
      const [value, setValue] = useState(['apple']);
      return (
        <TreeSelect
          nodes={nodes}
          multiple
          aria-label="Produce"
          value={value}
          onValueChange={setValue}
          renderTag={({ node, onRemove, disabled }) => (
            <button type="button" disabled={disabled} onClick={onRemove}>
              Delete {node.label}
            </button>
          )}
          renderPopup={() => (
            <button type="button" onClick={() => setValue(['lemon'])}>
              Choose lemon
            </button>
          )}
        />
      );
    }
    await render(<Example />);
    await trigger().click();
    await page.getByRole('button', { name: 'Choose lemon' }).click();
    await userEvent.keyboard('{Escape}');
    await page.getByRole('button', { name: 'Delete Lemon' }).click();
    await expect.element(trigger()).toHaveTextContent('Select options');
  });

  it('uses localized messages, overrides and textValue for rich labels', async () => {
    await render(
      <ConfigProvider locale="zh-CN" messages={{ treeSelect: { search: '查找品种' } }}>
        <TreeSelect multiple nodes={[{ value: 'lemon', label: <strong>Lemon</strong>, textValue: 'Lemon fruit' }]} />
      </ConfigProvider>
    );
    await page.getByRole('button', { name: '选择选项' }).click();
    await page.getByRole('textbox', { name: '查找品种' }).fill('fruit');
    await item('Lemon fruit').click();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('button', { name: '移除 Lemon fruit' })).toBeVisible();
  });

  it('lets Tab leave the popup and dismisses on an outside click without stealing focus', async () => {
    await render(
      <>
        <TreeSelect nodes={nodes} aria-label="Produce" />
        <button type="button" style={{ position: 'fixed', bottom: 8, right: 8 }}>
          Next field
        </button>
      </>
    );
    await trigger().click();
    await expect.element(page.getByRole('textbox')).toHaveFocus();
    await userEvent.keyboard('{Tab}');
    await expect.element(tree()).toHaveFocus();
    await userEvent.keyboard('{Tab}');
    await expect.element(page.getByRole('button', { name: 'Next field' })).toHaveFocus();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await trigger().click();
    await page.getByRole('button', { name: 'Next field' }).click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Next field' })).toHaveFocus();
  });

  it('retains unknown selected keys until data arrives', async () => {
    const screen = await render(<TreeSelect nodes={[]} value="apple" aria-label="Produce" />);
    await expect.element(trigger()).toHaveTextContent('apple');
    await screen.rerender(<TreeSelect nodes={nodes} value="apple" aria-label="Produce" />);
    await expect.element(trigger()).toHaveTextContent('Apple');
    await screen.rerender(<TreeSelect nodes={nodes} value={null} aria-label="Produce" />);
    await expect.element(trigger()).toHaveTextContent('Select options');
  });
});
