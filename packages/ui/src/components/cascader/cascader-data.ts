'use client';

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

/** One segment of a selected path. */
export type CascaderValue = string | number;

/** One node in the hierarchy. */
export interface CascaderOption {
  /** Values must be unique among siblings, but may repeat under different parents. */
  value: CascaderValue;
  /** Display label, also used for local search and keyboard typeahead. */
  label: string;
  /** Prevents selecting this option or any of its descendants. */
  disabled?: boolean;
  /** Immediate children. Undefined allows lazy loading, while an empty array is already loaded. */
  children?: readonly CascaderOption[];
  /** Marks a branch, even when loading returns no children. Omit children until they are available. */
  hasChildren?: boolean;
}

/** Context for loading the immediate children of a branch. */
export interface CascaderLoadRequest {
  /** Complete parent path from the root to the expanded or unresolved branch. */
  path: readonly CascaderValue[];
  /** Option objects corresponding to the parent path. */
  options: readonly CascaderOption[];
  /** Aborted when the request becomes obsolete or the component unmounts. */
  signal: AbortSignal;
}

/** Returns immediate children. Rejections show a generic error and an explicit retry action. */
export type CascaderLoader = (request: CascaderLoadRequest) => Promise<readonly CascaderOption[]>;

type Entry = { status: 'loading' | 'error' } | { status: 'ready'; items: readonly CascaderOption[] };

export const pathKey = (path: readonly CascaderValue[]) => JSON.stringify(path);
export const isBranch = (option: CascaderOption) => !!(option.hasChildren || option.children?.length);

export function useCascaderData(
  options: readonly CascaderOption[],
  loadChildren: CascaderLoader | undefined,
  resetKey: unknown,
  enabled: boolean
) {
  const optionsKey = useMemo(
    () => JSON.stringify(options, ['value', 'label', 'disabled', 'children', 'hasChildren']),
    [options]
  );
  const [cache, setCache] = useState({ optionsKey, resetKey, enabled, entries: new Map<string, Entry>() });
  const requests = useRef(new Map<string, AbortController>());
  const loader = useRef(loadChildren);
  const source = useRef({ optionsKey, resetKey, enabled });
  const entries =
    cache.optionsKey === optionsKey && Object.is(cache.resetKey, resetKey) ? cache.entries : new Map<string, Entry>();

  if (cache.optionsKey !== optionsKey || !Object.is(cache.resetKey, resetKey) || cache.enabled !== enabled) {
    setCache({
      optionsKey,
      resetKey,
      enabled,
      entries: new Map([...entries].filter(([, entry]) => entry.status !== 'loading')),
    });
  }

  useLayoutEffect(() => {
    loader.current = loadChildren;
  }, [loadChildren]);

  useLayoutEffect(() => {
    source.current = { optionsKey, resetKey, enabled };
    const pending = requests.current;
    return () => {
      for (const controller of pending.values()) controller.abort();
      pending.clear();
    };
  }, [optionsKey, resetKey, enabled]);

  const load = useCallback(async (pathOptions: readonly CascaderOption[]) => {
    const { optionsKey: root, resetKey: key, enabled: active } = source.current;
    if (!active || !loader.current) return;
    const path = pathOptions.map((item) => item.value);
    const id = pathKey(path);
    if (requests.current.has(id)) return;
    const controller = new AbortController();
    requests.current.set(id, controller);
    const update = (entry: Entry) => {
      setCache((prev) => ({
        optionsKey: root,
        resetKey: key,
        enabled: active,
        entries: new Map(prev.optionsKey === root && Object.is(prev.resetKey, key) ? prev.entries : []).set(id, entry),
      }));
    };
    update({ status: 'loading' });
    try {
      const items = await loader.current({ path, options: pathOptions, signal: controller.signal });
      if (!Array.isArray(items)) throw new TypeError('Cascader loadChildren must resolve to an array.');
      if (!controller.signal.aborted) update({ status: 'ready', items });
    } catch {
      if (!controller.signal.aborted) update({ status: 'error' });
    } finally {
      if (requests.current.get(id) === controller) requests.current.delete(id);
    }
  }, []);

  const children = (option: CascaderOption, path: readonly CascaderValue[]) => {
    const entry = entries.get(pathKey(path));
    return option.children ?? (entry?.status === 'ready' ? entry.items : undefined);
  };

  const resolve = (path: readonly CascaderValue[]) => {
    const result: CascaderOption[] = [];
    let items: readonly CascaderOption[] | undefined = options;
    for (const value of path) {
      const option = items?.find((item) => item.value === value);
      if (!option) break;
      result.push(option);
      items = children(
        option,
        result.map((item) => item.value)
      );
    }
    return result;
  };

  return { optionsKey, entries, children, resolve, load };
}
