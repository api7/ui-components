import { type ComboboxLoadRequest, type ComboboxPage, type ComboboxProps } from './combobox';
import { expectTypeOf, it } from 'vitest';

interface Item {
  id: string;
  label: string;
}

type Loader = (request: ComboboxLoadRequest) => Promise<ComboboxPage<Item>>;
type DistributiveOmit<T, K extends keyof T> = T extends unknown ? Omit<T, K> : never;

it('keeps local and managed remote data sources mutually exclusive', () => {
  expectTypeOf<{ items: Item[]; inputValue: string }>().toExtend<ComboboxProps<Item>>();
  expectTypeOf<{ loadItems: Loader; debounceMs: number; resetKey: string }>().toExtend<ComboboxProps<Item>>();
  expectTypeOf<{ loadItems: Loader; items: Item[] }>().not.toExtend<ComboboxProps<Item>>();
  expectTypeOf<{ loadItems: Loader; filteredItems: Item[] }>().not.toExtend<ComboboxProps<Item>>();
  expectTypeOf<{ loadItems: Loader; filter: null }>().not.toExtend<ComboboxProps<Item>>();
  expectTypeOf<{ loadItems: Loader; inputValue: string }>().not.toExtend<ComboboxProps<Item>>();
  expectTypeOf<{ loadItems: Loader; defaultInputValue: string }>().not.toExtend<ComboboxProps<Item>>();
  expectTypeOf<{ items: Item[]; debounceMs: number }>().not.toExtend<ComboboxProps<Item>>();
  expectTypeOf<{ items: Item[]; resetKey: string }>().not.toExtend<ComboboxProps<Item>>();
});

it('types single and multiple selections and keeps unparameterized wrappers compatible', () => {
  expectTypeOf<NonNullable<ComboboxProps<Item, false>['onValueChange']>>().parameter(0).toEqualTypeOf<Item | null>();
  expectTypeOf<NonNullable<ComboboxProps<Item, true>['onValueChange']>>().parameter(0).toEqualTypeOf<Item[]>();
  expectTypeOf<ComboboxProps['value']>().toEqualTypeOf<unknown>();
  expectTypeOf<ComboboxProps['multiple']>().toEqualTypeOf<boolean | undefined>();
  expectTypeOf<NonNullable<ComboboxProps<Item, boolean>['onValueChange']>>()
    .parameter(0)
    .toEqualTypeOf<Item | Item[] | null>();
});

it('preserves data-source constraints when a wrapper omits children distributively', () => {
  type Props = DistributiveOmit<ComboboxProps<Item>, 'children'>;
  expectTypeOf<Props>().toExtend<ComboboxProps<Item>>();
  expectTypeOf<{ items: Item[]; multiple: boolean }>().toExtend<Props>();
  expectTypeOf<{ loadItems: Loader; multiple: boolean }>().toExtend<Props>();
  expectTypeOf<{ loadItems: Loader; items: Item[] }>().not.toExtend<Props>();
  expectTypeOf<DistributiveOmit<ComboboxProps, 'children'>>().toExtend<ComboboxProps>();
});

it('identifies the unsupported plain Omit wrapper while preserving local Pick wrappers', () => {
  expectTypeOf<Omit<ComboboxProps, 'children'>>().not.toExtend<ComboboxProps>();
  expectTypeOf<Pick<ComboboxProps, 'items' | 'onValueChange'>>().toExtend<ComboboxProps>();
});
