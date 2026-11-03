# TreeSelect

`TreeSelect` selects independently from hierarchical data. It provides a searchable popover, single or multiple selection, removable tags, and keyboard navigation. Import it and its types from `@api7/ui-components`.

```tsx
import { Field, FieldLabel, TreeSelect, type TreeSelectNode } from '@api7/ui-components';
import { useState } from 'react';

const nodes: TreeSelectNode[] = [
  {
    value: 'design',
    label: 'Design',
    selectable: false,
    children: [
      { value: 'research', label: 'Research' },
      { value: 'product', label: 'Product design' },
    ],
  },
];

export function TeamPicker() {
  const [teams, setTeams] = useState<string[]>([]);
  return (
    <Field className="w-80">
      <FieldLabel>Teams</FieldLabel>
      <TreeSelect nodes={nodes} multiple value={teams} onValueChange={setTeams} defaultExpandAll clearable />
    </Field>
  );
}
```

## Data and selection

Every node has a globally unique string `value` and a React `label`. `children` holds its descendants. Supply `textValue` for rich labels so search, typeahead and accessible names use readable text. Map application data to this shape before passing it in.

Without `multiple`, `value`, `defaultValue` and `onValueChange` use `string | null`. With `multiple`, they use `string[]`. Omit `value` for uncontrolled state. Passing the `value` prop, including `undefined`, keeps the control controlled. Unknown selected keys display their raw value until a matching node is available.

Selection is independent: selecting a parent does not select its descendants, and there is no checkbox cascade or half-selected state. Set `selectable: false` on a grouping node to make clicking it expand or collapse the branch. `disabled: true` disables a node and all its descendants. `disabled` or `readOnly` on the component prevents edits; a disabled `Field` also disables it. A disabled selected node cannot be individually removed; the explicit `clearable` action clears the whole selection.

`name` submits one hidden input per selected value, or an empty string for an empty single selection. A surrounding `Field` supplies the name, label, descriptions, invalid state and disabled state. Use controlled state for form validation and resets; `Field.Control` receives a comma-joined display value, so array validation should be handled in the application's form adapter. Native required validation and native form reset are not implemented. `onBlur` observes the trigger leaving focus, including when focus moves into the popup.

## Search and expansion

Search is enabled by default. It matches `textValue` or a plain-text label without case sensitivity, keeping the path to each match and descendants of matching branches visible. Search temporarily opens matching branches without changing the saved expansion state. Clearing search restores that state; closing the popup resets uncontrolled search. `searchable={false}` hides search.

| State     | Controlled prop  | Initial value                                 | Callback                 |
| --------- | ---------------- | --------------------------------------------- | ------------------------ |
| Popup     | `open`           | `defaultOpen`                                 | `onOpenChange`           |
| Search    | `searchValue`    | Empty string                                  | `onSearchValueChange`    |
| Expansion | `expandedValues` | `defaultExpandedValues` or `defaultExpandAll` | `onExpandedValuesChange` |

`defaultExpandAll` only applies to the initial nodes. Control `expandedValues` when later data should expand too. All nodes are rendered, without virtualization, lazy loading, or pagination.

## Custom rendering

`renderTag({ node, disabled, onRemove })` replaces each selected tag in multiple mode. Use `disabled` on your remove button and call `onRemove` to update selection and restore trigger focus. The callback itself also respects disabled state. Give custom remove buttons an accessible name.

`renderPopup(content)` wraps or replaces the built-in search and tree. A footer can update the same controlled value:

```tsx
<TreeSelect
  nodes={nodes}
  multiple
  value={teams}
  onValueChange={setTeams}
  renderPopup={(content) => (
    <>
      {content}
      <button type="button" onClick={() => setTeams([])}>
        Reset teams
      </button>
    </>
  )}
/>
```

A complete replacement should provide its own accessible interaction and focus behavior. Keep selected nodes in `nodes` to resolve their labels even when replacing the tree. `className` sizes the control, and `popupClassName` customizes the popup. `empty` replaces the no-results message. Placeholder, search, clear, remove, expand, collapse and popup labels follow `ConfigProvider`'s `treeSelect` messages in English and Chinese.

## Keyboard and accessibility

Label the control with `FieldLabel`, `aria-label` or `aria-labelledby`. `id`, `aria-describedby` and `aria-invalid` are forwarded to its trigger. The trigger is a button opening a dialog that contains an optional search input and a tree, not an editable combobox.

Enter, Space or Arrow Down opens the popup. From search, Arrow Down or Arrow Up moves into the tree. In the tree, Up/Down moves through visible nodes, Right expands or enters a branch, Left collapses or moves to its parent, and Home/End moves to the first/last node. Typing moves to matching names. Enter or Space selects the active node; multiple mode toggles it without closing. Focus movement does not change selection. Disabled nodes remain discoverable but cannot be selected. Escape dismisses the popup and restores trigger focus. Tab moves through the popup's focusable controls and out of the popup.
