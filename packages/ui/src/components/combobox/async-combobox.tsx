'use client';

import { Button } from '@/components/button/button';
import { Spinner } from '@/components/spinner/spinner';
import { useMessages } from '@/config/config-provider';
import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import {
  createContext,
  type Ref,
  type RefObject,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

export interface AsyncComboboxRequest {
  search: string;
  /** Starts at 1 and advances after each successful page, including empty pages. */
  page: number;
  signal: AbortSignal;
}

export interface AsyncComboboxPage<Item> {
  items: Item[];
  hasMore: boolean;
}

export type AsyncComboboxProps<Item, Multiple extends boolean | undefined = false> = Omit<
  ComboboxPrimitive.Root.Props<Item, Multiple>,
  'items' | 'filteredItems' | 'filter' | 'inputValue' | 'defaultInputValue'
> & {
  loadItems: (request: AsyncComboboxRequest) => Promise<AsyncComboboxPage<Item>>;
  /** Delay before a nonempty search. An empty search loads immediately. */
  debounceMs?: number;
  /** Change this when the data source changes. Selection stays under the caller's control. */
  resetKey?: unknown;
};

interface AsyncState {
  loading: boolean;
  hasMore: boolean;
  failed: boolean;
  loadMore: () => void;
}

const AsyncComboboxContext = createContext<(AsyncState & { inputRef: RefObject<HTMLInputElement | null> }) | null>(
  null
);

export function useAsyncComboboxContext() {
  return useContext(AsyncComboboxContext);
}

export function useAsyncComboboxInputRef(ref: Ref<HTMLInputElement> | undefined) {
  const asyncInputRef = useAsyncComboboxContext()?.inputRef;
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current!, []);
  useImperativeHandle(asyncInputRef, () => inputRef.current!, []);
  return inputRef;
}

function useAsyncItems<Item>(
  loadItems: AsyncComboboxProps<Item>['loadItems'],
  search: string,
  enabled: boolean,
  debounceMs: number,
  resetKey: unknown
) {
  const loader = useRef(loadItems);
  useLayoutEffect(() => {
    loader.current = loadItems;
  }, [loadItems]);

  const [state, setState] = useState<AsyncState & { items: Item[] }>({
    items: [],
    loading: true,
    hasMore: false,
    failed: false,
    loadMore: () => {},
  });

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    let items: Item[] = [];
    let page = 1;
    let hasMore = true;
    let loading = false;

    async function loadMore() {
      if (controller.signal.aborted || loading || !hasMore) return;
      loading = true;
      setState({ items, loading: true, hasMore, failed: false, loadMore });

      try {
        const result = await loader.current({ search, page, signal: controller.signal });
        if (controller.signal.aborted) return;
        items = [...items, ...result.items];
        hasMore = result.hasMore;
        page += 1;
        setState({ items, loading: false, hasMore, failed: false, loadMore });
      } catch {
        if (controller.signal.aborted) return;
        setState({ items, loading: false, hasMore, failed: true, loadMore });
      } finally {
        loading = false;
      }
    }

    setState({ items, loading: true, hasMore: false, failed: false, loadMore: () => {} });
    const timeout = setTimeout(() => void loadMore(), search ? debounceMs : 0);
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [search, enabled, debounceMs, resetKey]);

  return state;
}

function AsyncCombobox<Item, Multiple extends boolean | undefined = false>({
  loadItems,
  debounceMs = 300,
  resetKey,
  open: openProp,
  defaultOpen = false,
  disabled,
  onOpenChange,
  onInputValueChange,
  ...props
}: AsyncComboboxProps<Item, Multiple>) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const state = useAsyncItems(loadItems, search, open && !disabled, debounceMs, resetKey);

  return (
    <AsyncComboboxContext.Provider value={{ ...state, inputRef }}>
      <ComboboxPrimitive.Root
        {...props}
        disabled={disabled}
        items={state.items}
        filter={null}
        open={open}
        onOpenChange={(nextOpen, details) => {
          onOpenChange?.(nextOpen, details);
          if (details.isCanceled) return;
          setUncontrolledOpen(nextOpen);
        }}
        onInputValueChange={(value, details) => {
          onInputValueChange?.(value, details);
          if (details.isCanceled) return;
          if (
            details.reason === 'input-change' ||
            details.reason === 'input-clear' ||
            details.reason === 'clear-press'
          ) {
            setSearch(value);
          } else if (details.reason === 'item-press' || details.reason === 'none') {
            setSearch('');
          }
        }}
      />
    </AsyncComboboxContext.Provider>
  );
}

export function AsyncComboboxStatus() {
  const state = useAsyncComboboxContext();
  const messages = useMessages();
  if (!state) return null;

  return (
    <>
      <ComboboxPrimitive.Status
        className="flex items-center gap-2 px-4 py-2.5 text-sm text-muted-foreground empty:p-0"
        data-slot="combobox-status"
      >
        {state.loading ? (
          <>
            <Spinner size="sm" aria-hidden="true" />
            {messages.asyncCombobox.loading}
          </>
        ) : state.failed ? (
          messages.asyncCombobox.error
        ) : null}
      </ComboboxPrimitive.Status>
      {!state.loading && (state.failed || state.hasMore) && (
        <div className="px-4 py-2" data-slot="combobox-pagination">
          <Button
            type="button"
            variant="link"
            onClick={() => {
              state.inputRef.current?.focus();
              state.loadMore();
            }}
          >
            {state.failed ? messages.asyncCombobox.retry : messages.asyncCombobox.loadMore}
          </Button>
        </div>
      )}
    </>
  );
}

export { AsyncCombobox };
