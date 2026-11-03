import { type ComboboxLoadRequest, type ComboboxPage, type ComboboxProps } from './combobox';
import { expectTypeOf, it } from 'vitest';

interface Item {
  id: string;
  label: string;
}

type Loader = (request: ComboboxLoadRequest) => Promise<ComboboxPage<Item>>;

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
});
