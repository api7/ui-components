# Combobox

`Combobox` filters a local `items` array. `AsyncCombobox` loads remote items and uses the same input, content, item, group, and chip parts. Both support single and multiple selection, controlled values, disabled items, and custom option content.

## Async loading and pagination

Replace the root with `AsyncCombobox` and supply `loadItems`. The loader receives `{ search, page, signal }` and returns `{ items, hasMore }`. Pages start at 1. The component appends each successful page, including advancing past empty pages when `hasMore` is true. It does not filter the server's results again.

```tsx
import {
  AsyncCombobox,
  type AsyncComboboxRequest,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from '@api7/ui-components';

interface Workspace {
  id: string;
  name: string;
}

async function loadWorkspaces({ search, page, signal }: AsyncComboboxRequest) {
  const params = new URLSearchParams({ search, page: String(page), pageSize: '20' });
  const response = await fetch(`/api/workspaces?${params}`, { signal });
  if (!response.ok) throw new Error('Could not load workspaces');
  const data: { items: Workspace[]; hasMore: boolean } = await response.json();
  return data;
}

export function WorkspacePicker() {
  return (
    <AsyncCombobox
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
    </AsyncCombobox>
  );
}
```

The popup loads on opening and refreshes from page 1 on reopening. Nonempty searches are debounced by `debounceMs` (300ms by default); clearing the search loads immediately. Search changes reset the loaded pages. Closing, disabling, unmounting, or changing the search or `resetKey` aborts pending work. Responses from obsolete requests are ignored even if the loader does not support cancellation. Pass `signal` to your request client to stop the network request too. A loader must reject on failure; an empty successful page is not an error.

`ComboboxContent` loads the next page when scrolled near the bottom. Its “Load more” button also lets keyboard users advance and makes short or empty pages navigable. `hasMore: false` stops pagination. A failed request preserves previous pages and offers “Retry” for the same page, without an automatic retry loop. Loading and error states suppress the empty message. The options list exposes `aria-busy`, and a status region announces loading and errors outside the listbox.

The `ConfigProvider` message section `asyncCombobox` supplies `loading`, `error`, `retry`, and `loadMore` in English and Simplified Chinese. Override individual messages with `messages`. `ComboboxContent.empty` still customizes the completed empty result.

## Selection and changing data sources

`value`, `defaultValue`, and `onValueChange` use item objects or primitive values, as with `Combobox`. For objects, provide `isItemEqualToValue` using a stable ID and a label formatter unless the objects already have `label` and `value` properties. Selected objects retain their labels even when they are absent from the current page. Use `multiple` with `ComboboxValue`, `ComboboxChips`, `ComboboxChip`, and `ComboboxChipsInput` to keep removable selections across searches.

Change `resetKey` when a parent selection or a data source changes, for example `resetKey={organizationId}`. It restarts the current search at page 1 without clearing selected values. Clear dependent selections in the application if they are no longer valid. Use a stable primitive or memoized object for `resetKey`; changing the identity of `loadItems` alone does not reset the list.

`AsyncCombobox` manages input text and server filtering, so it does not accept `inputValue`, `defaultInputValue`, `items`, `filteredItems`, or `filter`. `onInputValueChange` still observes input events, while `open` and `onOpenChange` support a controlled popup. Choosing an item does not search for its display label. Each component keeps its own loading state; no cache or networking dependency is installed.
