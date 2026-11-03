# Combobox

`Combobox` accepts a local `items` array or a `loadItems` callback for remote data. Both modes use the same input, content, item, group, and chip parts and support single and multiple selection, controlled values, disabled items, and custom option content.

## Local and externally managed items

Use `items` for local filtering. Existing `filter`, `filteredItems`, `inputValue`, `defaultInputValue`, and input callbacks continue to work without `loadItems`. Applications that already manage remote results externally can keep passing their own `items` and `filter={null}` or `filteredItems`.

## Async loading and pagination

Pass `loadItems` to `Combobox` to let the component manage remote search and pagination. The loader receives `{ search, page, signal }` and returns `{ items, hasMore }`. Pages start at 1. The component appends each successful page, including advancing past empty pages when `hasMore` is true. It does not filter the server's results again.

```tsx
import { Combobox, type ComboboxLoadRequest, ComboboxContent, ComboboxInput, ComboboxItem } from '@api7/ui-components';

interface Workspace {
  id: string;
  name: string;
}

async function loadWorkspaces({ search, page, signal }: ComboboxLoadRequest) {
  const params = new URLSearchParams({ search, page: String(page), pageSize: '20' });
  const response = await fetch(`/api/workspaces?${params}`, { signal });
  if (!response.ok) throw new Error('Could not load workspaces');
  const data: { items: Workspace[]; hasMore: boolean } = await response.json();
  return data;
}

export function WorkspacePicker() {
  return (
    <Combobox
      loadItems={loadWorkspaces}
      debounceMs={300}
      itemToStringLabel={(workspace) => workspace.name}
      itemToStringValue={(workspace) => workspace.id}
      isItemEqualToValue={(a, b) => a.id === b.id}
    >
      <ComboboxInput aria-label="Workspace" placeholder="Search workspaces" />
      <ComboboxContent>
        {(workspace: Workspace) => (
          <ComboboxItem key={workspace.id} value={workspace}>
            {workspace.name}
          </ComboboxItem>
        )}
      </ComboboxContent>
    </Combobox>
  );
}
```

The popup loads on opening and refreshes from page 1 on reopening. Nonempty searches are debounced by `debounceMs` (300ms by default); clearing the search loads immediately. Search changes reset the loaded pages. Closing, disabling, unmounting, or changing the search or `resetKey` aborts pending work. Responses from obsolete requests are ignored even if the loader does not support cancellation. Pass `signal` to your request client to stop the network request too. A loader must reject on failure; an empty successful page is not an error.

Disabling the control clears its loading status and `aria-busy`, hides pagination actions, and stops loading more items on scroll while preserving loaded items and selection. Enabling an open control again refreshes its results from page 1.

`ComboboxContent` loads the next page when scrolled near the bottom. Its “Load more” button also lets keyboard users advance and makes short or empty pages navigable. `hasMore: false` stops pagination. A failed request preserves previous pages and offers “Retry” for the same page, without an automatic retry loop. Loading and error states suppress the empty message. The options list exposes `aria-busy`, and a status region announces loading and errors outside the listbox.

The `ConfigProvider` message section `combobox` supplies `loading`, `error`, `retry`, and `loadMore` in English and Simplified Chinese. Override individual messages with `messages`. `ComboboxContent.empty` still customizes the completed empty result.

## Selection and changing data sources

`value`, `defaultValue`, and `onValueChange` use item objects or primitive values, in either mode. For objects, provide `isItemEqualToValue` using a stable ID and a label formatter unless the objects already have `label` and `value` properties. Selected objects retain their labels even when they are absent from the current page. Use `multiple` with `ComboboxValue`, `ComboboxChips`, `ComboboxChip`, and `ComboboxChipsInput` to keep removable selections across searches.

Change `resetKey` when a parent selection or a data source changes, for example `resetKey={organizationId}`. It restarts the current search at page 1 without clearing selected values. Clear dependent selections in the application if they are no longer valid. Use a stable primitive or memoized object for `resetKey`; changing the identity of `loadItems` alone does not reset the list.

When `loadItems` is provided, `Combobox` manages input text and server filtering, so that mode does not accept `inputValue`, `defaultInputValue`, `items`, `filteredItems`, or `filter`. `onInputValueChange` still observes input events, while `open` and `onOpenChange` support a controlled popup. Choosing an item does not search for its display label. Each component keeps its own loading state; no cache or networking dependency is installed.

The data source modes are mutually exclusive in TypeScript. `debounceMs` and `resetKey` are only available with `loadItems`. `ComboboxProps<Item, Multiple>`, `ComboboxLoadRequest`, and `ComboboxPage<Item>` are exported for typed wrappers and loaders.

## Type compatibility

`ComboboxProps` is now a union of local and managed remote props. Direct forwarding of `ComboboxProps`, a boolean variable for `multiple`, and `Pick<ComboboxProps, 'items' | 'onValueChange'>` remain supported. Plain `Omit<ComboboxProps, 'children'>` combines the union's properties into one object type and loses the relationship between `loadItems` and the local props, so spreading that type into `Combobox` fails to compile. Apply `Omit` to each union member instead:

```ts
import type { ComboboxProps } from '@api7/ui-components';

type DistributiveOmit<T, K extends keyof T> = T extends unknown ? Omit<T, K> : never;
type PickerProps = DistributiveOmit<ComboboxProps, 'children'>;
```

Use `PickerProps` for a wrapper that provides its own children. It accepts either data source and continues to reject conflicting props, such as `items` together with `loadItems`.

The complete dictionary returned by `useMessages()` now requires `combobox.loading`, `error`, `retry`, and `loadMore`. Code constructing that resolved type must provide these fields or spread an existing resolved `combobox` section before overriding individual keys. For custom `ConfigProvider` dictionaries, use the public `Messages` or `MessagesOverride` types instead; the new fields remain optional on those inputs and receive localized defaults:

```ts
import type { MessagesOverride } from '@api7/ui-components';

const messages: MessagesOverride = {
  combobox: { empty: 'Nothing matched', retry: 'Try again' },
};
```
