import { useSyncExternalStore } from 'react';
import type { SearchEntry } from './search-index';

let entries: SearchEntry[] | null = null;
let request: Promise<void> | null = null;
const listeners = new Set<() => void>();

export function loadSearchIndex(): Promise<void> {
  request ??= fetch('/search-index.json')
    .then((res) => {
      if (!res.ok) throw new Error(`search index: ${res.status}`);
      return res.json() as Promise<SearchEntry[]>;
    })
    .then((data) => {
      entries = data;
    })
    .catch(() => {
      // An empty index shows "No results" instead of an error. The next
      // interaction tries again.
      entries ??= [];
      request = null;
    })
    .finally(() => {
      for (const listener of listeners) listener();
    });
  return request;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** `null` until the index loads. */
export function useSearchIndex(): SearchEntry[] | null {
  return useSyncExternalStore(
    subscribe,
    () => entries,
    () => null,
  );
}
