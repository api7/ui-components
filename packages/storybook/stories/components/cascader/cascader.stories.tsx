import {
  Button,
  Cascader,
  type CascaderLoader,
  type CascaderOption,
  type CascaderValue,
  ConfigProvider,
  Field,
  FieldDescription,
  FieldLabel,
} from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';

const options: readonly CascaderOption[] = [
  {
    value: 'books',
    label: 'Books',
    children: [
      {
        value: 'fiction',
        label: 'Fiction',
        children: [
          { value: 'new', label: 'New releases' },
          { value: 'classics', label: 'Classics' },
        ],
      },
      { value: 'history', label: 'History' },
      { value: 'archived', label: 'Archived', disabled: true },
    ],
  },
  {
    value: 'music',
    label: 'Music',
    children: [
      { value: 'jazz', label: 'Jazz' },
      { value: 'classical', label: 'Classical' },
    ],
  },
  { value: 'film', label: 'Film', disabled: true },
];
const lazyOptions: readonly CascaderOption[] = [
  { value: 'books', label: 'Books', hasChildren: true },
  { value: 'music', label: 'Music', hasChildren: true },
  { value: 'empty', label: 'Empty category', hasChildren: true },
];

const loadChildren: CascaderLoader = async ({ path, signal }) => {
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 350);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new Error('Aborted'));
      },
      { once: true }
    );
  });
  return options.find((option) => option.value === path[0])?.children ?? [];
};

const meta = {
  title: 'Cascader',
  component: Cascader,
  args: { options, clearable: true, searchable: true, onValueChange: fn() },
  argTypes: {
    onValueChange: { control: false },
    loadChildren: { control: false },
    displayValue: { control: false },
    popupProps: { control: false },
  },
  render: (args) => (
    <Field className="w-80">
      <FieldLabel>Category</FieldLabel>
      <Cascader {...args} />
      <FieldDescription>Choose a category and an optional subcategory.</FieldDescription>
    </Field>
  ),
} satisfies Meta<typeof Cascader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const SelectedPath: Story = {
  args: { defaultValue: ['books', 'fiction', 'classics'], clearable: false },
};

export const Clearable: Story = {
  args: { defaultValue: ['books', 'fiction', 'classics'] },
};

export const InlineSearch: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const input = within(canvasElement).getByRole('combobox');
    await userEvent.click(input);
    await userEvent.type(input, 'class');
    await expect(input).toHaveFocus();
    await expect(
      await within(canvasElement.ownerDocument.body).findByRole('option', { name: 'Books / Fiction / Classics' })
    ).toBeVisible();
  },
};

export const SelectPath: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('combobox'));
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole('option', { name: 'Books' }));
    await userEvent.click(await body.findByRole('option', { name: 'Fiction' }));
    await userEvent.click(await body.findByRole('option', { name: 'Classics' }));
    await expect(canvas.getByRole('combobox')).toHaveValue('Books / Fiction / Classics');
  },
};

export const IntermediateSelection: Story = {
  args: { changeOnSelect: true, defaultValue: ['books'], defaultOpen: true, searchable: false },
};

export const AsyncChildren: Story = {
  args: { options: lazyOptions, loadChildren, changeOnSelect: true },
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.click(within(canvasElement).getByRole('combobox'));
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole('option', { name: 'Books' }));
    await expect(await body.findByRole('option', { name: 'History' })).toBeVisible();
  },
};

export const WithoutSearchHint: Story = {
  ...AsyncChildren,
  decorators: [
    (Story) => (
      <ConfigProvider messages={{ cascader: { searchHint: '' } }}>
        <Story />
      </ConfigProvider>
    ),
  ],
};

export const RestoredPath: Story = {
  args: { options: lazyOptions, loadChildren, defaultValue: ['books', 'fiction', 'classics'] },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(within(canvasElement).getByRole('combobox')).toHaveValue('Books / Fiction / Classics'));
  },
};

export const RetryLoading: Story = {
  render: function RetryLoadingExample() {
    const [attempts] = useState(() => new Set<string>());
    const load: CascaderLoader = async (request) => {
      const key = JSON.stringify(request.path);
      if (!attempts.has(key)) {
        attempts.add(key);
        throw new Error('Unavailable');
      }
      return loadChildren(request);
    };
    return (
      <Field className="w-80">
        <FieldLabel>Category</FieldLabel>
        <Cascader options={lazyOptions} loadChildren={load} defaultOpen defaultValue={['books']} changeOnSelect />
      </Field>
    );
  },
};

export const Controlled: Story = {
  render: function ControlledExample() {
    const [value, setValue] = useState<readonly CascaderValue[] | null>(['music', 'jazz']);
    return (
      <div className="flex w-80 flex-col gap-3">
        <Field>
          <FieldLabel>Category</FieldLabel>
          <Cascader options={options} value={value} onValueChange={setValue} clearable searchable />
        </Field>
        <Button variant="outline" onClick={() => setValue(null)}>
          Reset category
        </Button>
      </div>
    );
  },
};

export const States: Story = {
  render: () => (
    <div className="grid w-80 gap-4">
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <Cascader options={options} defaultValue={['books', 'history']} clearable />
      </Field>
      <Field>
        <FieldLabel>Read only</FieldLabel>
        <Cascader options={options} value={['music', 'jazz']} readOnly />
      </Field>
      <Field>
        <FieldLabel>Loading</FieldLabel>
        <Cascader options={[]} loading />
      </Field>
      <Field>
        <FieldLabel>Empty</FieldLabel>
        <Cascader options={[]} />
      </Field>
    </div>
  ),
};
