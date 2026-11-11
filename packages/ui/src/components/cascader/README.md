# Cascader

`Cascader` selects one path from hierarchical options in a single popup. It supports any number of levels, optional intermediate selection, lazy children, search, and controlled or uncontrolled values. Each level is a named listbox, and the trigger works with `FieldLabel`, descriptions, and errors.

```tsx
import { Cascader, type CascaderOption, Field, FieldLabel } from '@api7/ui-components';

const options: readonly CascaderOption[] = [
  {
    value: 'books',
    label: 'Books',
    children: [
      { value: 'fiction', label: 'Fiction' },
      { value: 'history', label: 'History' },
    ],
  },
];

<Field>
  <FieldLabel>Category</FieldLabel>
  <Cascader options={options} searchable clearable changeOnSelect />
</Field>;
```

## Options and selection

An option has a `value` (string or number), a string `label`, optional `disabled`, and optional `children`. Values must be unique among siblings, but may repeat under different parents. The complete path identifies an option. A disabled ancestor also prevents selecting its descendants.

`value` and `defaultValue` are arrays such as `['books', 'fiction']`. `onValueChange(value, options)` supplies both the path and its option objects on each selection, including reselecting the current path; clearing emits `null` and an empty options array. Supplying the `value` prop, including `value={undefined}`, makes selection controlled. Otherwise `defaultValue` initializes internal selection. The default is leaf selection. With `changeOnSelect`, clicking a branch selects its path and keeps the popup open for further selection. Clicking a leaf closes it.

`disabled` and `readOnly` preserve the value and prevent opening or clearing. A surrounding disabled `Field` is respected. `loading` describes the root options while the caller loads them. `open`, `defaultOpen`, and `onOpenChange` control popup visibility. Native input attributes, including `id`, `ref`, `aria-label`, and `onBlur`, reach the trigger. The ref points to the input. `className` sizes the outer control; `popupProps` customizes the popup, including its theme, placement, and accessible name.

The trigger displays labels separated by `/`. Missing segments temporarily display their IDs, preserving externally supplied values while data arrives. Use `displayValue(value, resolvedOptions)` to return a different display string or to display externally known labels. Replacing options never silently clears a selected value. The application decides whether it remains valid.

`name`, supplied directly or inherited from `Field`, submits the path as JSON, or an empty string when cleared. Base UI `Form` submission and `Field` validation receive this same serialized path. A visually hidden form input handles submission and `required` validation independently of the trigger's displayed labels and search query. Typing a search does not satisfy `required`, and opening a selected searchable control does not make it invalid. `form` associates both inputs with an external form. Resetting a form restores `defaultValue` for an uncontrolled cascader; a controlled value remains owned by its caller.

## Lazy children

Mark an unloaded branch with `hasChildren: true` and leave `children` undefined. `loadChildren` receives the full parent path, its option objects, and an `AbortSignal`, and returns its immediate children. Supplying `children: []` means the children are already loaded and empty. `hasChildren: true` explicitly identifies a branch even if loading returns an empty array. It shows the empty state and remains unselectable in leaf-only mode. Enable `changeOnSelect` to select such a branch, or supply an option without `hasChildren` when it should be a leaf.

```tsx
import { Cascader, type CascaderLoader, type CascaderOption } from '@api7/ui-components';

const categories: readonly CascaderOption[] = [{ value: 'books', label: 'Books', hasChildren: true }];

const loadChildren: CascaderLoader = async ({ path, signal }) => {
  const parent = encodeURIComponent(String(path[path.length - 1]));
  const response = await fetch(`/api/categories/${parent}/children`, { signal });
  if (!response.ok) throw new Error('Could not load categories');
  return response.json();
};

<Cascader options={categories} loadChildren={loadChildren} changeOnSelect searchable />;
```

Expanding a branch requests only its children. Duplicate in-flight requests for the same path are suppressed. Successful responses are cached by complete path, so equal child IDs under different parents cannot collide. Failures, including loader results that are not arrays, show the generic `cascader.error` message and a retry action, and an empty successful response shows an empty state. Errors do not retry automatically or change selection. The component does not expose or display the original exception. For diagnostics or a toast, catch the exception inside your loader, handle it as needed, and rethrow it to retain the component's error and retry state. Check `signal.aborted` before reporting an error from a canceled request.

Treat `options` as immutable. Recreating an equivalent tree preserves expanded columns, pending requests, and cached children. Changing an option's `value`, `label`, `disabled`, `hasChildren`, or supplied `children`, or changing `resetKey`, invalidates the cache, aborts pending requests, and restores the selected path. Use `resetKey` when the underlying data source changes without changing root option contents, and clear an obsolete controlled value in the application. Changing only the loader function does not invalidate the cache, and subsequent requests use the latest callback. Disabling, making the control read only, and unmounting abort pending work. Aborted responses are ignored even when the loader does not honor the signal.

A supplied path whose labels require unloaded ancestors is restored progressively, even while the popup is closed. Closing cancels browsing requests when there is no selected descendant path to restore. Loading selected ancestors can continue while closed. An unknown or removed path stays visible by ID until the application replaces or clears it.

## Search and keyboard

`searchable` lets users type directly in the original input. The popup has no separate search field. It matches labels anywhere along supplied or already loaded paths, and results display the complete path. Reopening the popup restores the selected path and clears the previous search, including when the parent controls `open`. Search never fetches unknown descendants. With a loader, the popup explicitly explains that only loaded options are searched. Remote search across an entire hierarchy is outside this API.

Enter or Up/Down opens the popup. Space also opens it when search is disabled; otherwise it is part of the search text. In a level, Up/Down move between enabled options, Home/End move to the first/last enabled option, and typing a label prefix moves focus. Right expands a branch and enters its child level; Left returns to its parent level. These horizontal keys reverse in RTL. Enter or Space selects an eligible option. Tab moves between popup controls, and Escape dismisses the popup and returns focus to the trigger. In search, Down moves from the original input into the results.

The `cascader` section of `ConfigProvider` messages supplies placeholders, accessible level names, search hints, loading, error, retry, clear, and empty text in English and Simplified Chinese. Partial overrides inherit all other defaults. Set `messages={{ cascader: { searchHint: '' } }}` to omit the search hint and its header row without changing lazy loading or search behavior. Existing `Messages` dictionaries can omit this section; code constructing a fully resolved `useMessages()` return value needs to include it.
