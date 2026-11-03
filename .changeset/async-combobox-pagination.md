---
'@api7/ui-components': minor
---

Extend Combobox with an optional loadItems callback for debounced remote search, paginated loading, request cancellation, and localized loading and retry states. Disabling the control cancels pending work, clears the loading status, and suppresses pagination actions while preserving loaded items and selection. Preserve existing local and externally controlled runtime behavior.

`ComboboxProps` is now a union that keeps local and managed remote data sources mutually exclusive. Wrappers using `Omit<ComboboxProps, ...>` must apply `Omit` distributively to preserve the union, as shown in the Combobox guide. Direct prop forwarding and `Pick<ComboboxProps, 'items' | 'onValueChange'>` remain supported.

The resolved message type returned by `useMessages()` now requires `combobox.loading`, `error`, `retry`, and `loadMore`. Code constructing a complete resolved dictionary must supply these fields or spread an existing resolved combobox section. Custom dictionaries typed as `Messages` or `MessagesOverride` can continue to omit them; `ConfigProvider` fills in the defaults.
