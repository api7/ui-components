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
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface ComboboxLoadRequest {
  search: string;
  /** Starts at 1 and advances after each successful page, including empty pages. */
  page: number;
  signal: AbortSignal;
}

export interface ComboboxPage<Item> {
  items: Item[];
  hasMore: boolean;
}

export interface ComboboxLoadingOptions<Item> {
  loadItems: (request: ComboboxLoadRequest) => Promise<ComboboxPage<Item>>;
  /** Delay before a nonempty search. An empty search loads immediately. */
  debounceMs?: number;
  /** Change this when the data source changes. Selection stays under the caller's control. */
  resetKey?: unknown;
}

interface AsyncState {
  loading: boolean;
  hasMore: boolean;
  failed: boolean;
  loadMore: () => void;
}

export const ComboboxLoadingContext = createContext<
  (AsyncState & { enabled: boolean; inputRef: RefObject<HTMLInputElement | null> }) | null
>(null);

export function useComboboxLoadingContext() {
  return useContext(ComboboxLoadingContext);
}

function attachInputRef(ref: Ref<HTMLInputElement> | undefined, node: HTMLInputElement | null) {
  if (typeof ref === 'function') {
    const cleanup = ref(node);
    return typeof cleanup === 'function'
      ? cleanup
      : () => {
          ref(null);
        };
  }
  if (!ref) return () => {};
  ref.current = node;
  return () => {
    ref.current = null;
  };
}

export function useComboboxInputRef(ref: Ref<HTMLInputElement> | undefined) {
  const inputRef = useComboboxLoadingContext()?.inputRef;
  return useMemo(() => {
    if (!inputRef) return ref;
    return (node: HTMLInputElement | null) => {
      const cleanupExternal = attachInputRef(ref, node);
      const cleanupInternal = attachInputRef(inputRef, node);
      return () => {
        cleanupExternal();
        cleanupInternal();
      };
    };
  }, [ref, inputRef]);
}

export function useComboboxLoading<Item>(
  loadItems: ComboboxLoadingOptions<Item>['loadItems'] | undefined,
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
      if (!loader.current || controller.signal.aborted || loading || !hasMore) return;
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

  return { ...state, enabled, loading: enabled && state.loading };
}

export function ComboboxLoadingStatus() {
  const state = useComboboxLoadingContext();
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
            {messages.combobox.loading}
          </>
        ) : state.failed ? (
          messages.combobox.error
        ) : null}
      </ComboboxPrimitive.Status>
      {state.enabled && !state.loading && (state.failed || state.hasMore) && (
        <div className="px-4 py-2" data-slot="combobox-pagination">
          <Button
            type="button"
            variant="link"
            onClick={() => {
              state.inputRef.current?.focus();
              state.loadMore();
            }}
          >
            {state.failed ? messages.combobox.retry : messages.combobox.loadMore}
          </Button>
        </div>
      )}
    </>
  );
}
