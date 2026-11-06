'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

export type CascaderValue = string | number;

export interface CascaderOption {
  /** Values must be unique among siblings, but may repeat under different parents. */
  value: CascaderValue;
  label: string;
  disabled?: boolean;
  children?: readonly CascaderOption[];
  /** Marks an unloaded branch. Omit children until they are available. */
  hasChildren?: boolean;
}

export interface CascaderLoadRequest {
  path: readonly CascaderValue[];
  options: readonly CascaderOption[];
  signal: AbortSignal;
}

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
  const [cache, setCache] = useState({ options, resetKey, enabled, entries: new Map<string, Entry>() });
  const requests = useRef(new Map<string, AbortController>());
  const loader = useRef(loadChildren);
  const source = useRef({ options, resetKey, enabled });
  const entries =
    cache.options === options && Object.is(cache.resetKey, resetKey) ? cache.entries : new Map<string, Entry>();

  if (cache.options !== options || !Object.is(cache.resetKey, resetKey) || cache.enabled !== enabled) {
    setCache({
      options,
      resetKey,
      enabled,
      entries: new Map([...entries].filter(([, entry]) => entry.status !== 'loading')),
    });
  }

  useLayoutEffect(() => {
    loader.current = loadChildren;
  }, [loadChildren]);

  useLayoutEffect(() => {
    source.current = { options, resetKey, enabled };
    const pending = requests.current;
    return () => {
      for (const controller of pending.values()) controller.abort();
      pending.clear();
    };
  }, [options, resetKey, enabled]);

  const load = useCallback(async (pathOptions: readonly CascaderOption[]) => {
    const { options: root, resetKey: key, enabled: active } = source.current;
    if (!active || !loader.current) return;
    const path = pathOptions.map((item) => item.value);
    const id = pathKey(path);
    if (requests.current.has(id)) return;
    const controller = new AbortController();
    requests.current.set(id, controller);
    const update = (entry: Entry) => {
      setCache((prev) => ({
        options: root,
        resetKey: key,
        enabled: active,
        entries: new Map(prev.options === root && Object.is(prev.resetKey, key) ? prev.entries : []).set(id, entry),
      }));
    };
    update({ status: 'loading' });
    try {
      const items = await loader.current({ path, options: pathOptions, signal: controller.signal });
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

  return { entries, children, resolve, load };
}
