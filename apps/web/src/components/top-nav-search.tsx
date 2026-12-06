'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { Input } from '@matixui/components/input';
import { Kbd } from '@matixui/components/kbd';
import type { SearchEntry } from '@/lib/search-index';
import { loadSearchIndex, useSearchIndex } from '@/lib/search-client';

function score(entry: SearchEntry, query: string): number {
  const q = query.toLowerCase();
  const title = entry.title.toLowerCase();
  const desc = entry.description.toLowerCase();
  const kw = (entry.keywords ?? '').toLowerCase();

  if (title === q) return 100;
  if (title.startsWith(q)) return 80;
  if (title.includes(q)) return 60;
  if (kw.includes(q)) return 40;
  if (desc.includes(q)) return 20;
  return 0;
}

export function TopNavSearch() {
  const index = useSearchIndex();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const optionId = (i: number) => `${listId}-${i}`;

  const results = useMemo(() => {
    const q = query.trim();
    if (!q || !index) return [];
    return index
      .map((entry) => ({ entry, s: score(entry, q) }))
      .filter(({ s }) => s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 8)
      .map(({ entry }) => entry);
  }, [query, index]);

  useEffect(() => {
    setActive(-1);
  }, [query]);

  useEffect(() => {
    if (active < 0) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  function navigate(entry: SearchEntry) {
    setOpen(false);
    setQuery('');
    router.push(entry.url);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      if (results.length === 0) return;
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      if (results.length === 0) return;
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (e.key === 'Enter') {
      const target = active >= 0 ? results[active] : results[0];
      if (target) {
        e.preventDefault();
        navigate(target);
      }
    } else if (e.key === 'Escape') {
      // Focus stays in the field. A second Escape clears it.
      if (showDropdown) setOpen(false);
      else setQuery('');
    }
  }

  const showDropdown = open && query.trim().length > 0;
  const pending = index === null;

  return (
    <div className="top-nav-search" ref={wrapRef}>
      <Input
        ref={inputRef}
        type="search"
        size="sm"
        placeholder="Search..."
        value={query}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          void loadSearchIndex();
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-label="Search"
        aria-keyshortcuts="Meta+K Control+K"
        aria-autocomplete="list"
        aria-expanded={showDropdown && results.length > 0}
        aria-controls={showDropdown && results.length > 0 ? listId : undefined}
        aria-activedescendant={showDropdown && active >= 0 ? optionId(active) : undefined}
        prefix={<Search size={14} aria-hidden="true" />}
        suffix={
          <span className="top-nav-search-kbd-slot" aria-hidden="true">
            <Kbd>⌘K</Kbd>
          </span>
        }
      />
      <span role="status" className="sr-only">
        {!showDropdown
          ? ''
          : pending
            ? 'Loading results'
            : `${results.length} ${results.length === 1 ? 'result' : 'results'}`}
      </span>
      {showDropdown &&
        (pending ? (
          <div className="top-nav-search-results">
            <div className="top-nav-search-empty">Loading&hellip;</div>
          </div>
        ) : results.length === 0 ? (
          <div className="top-nav-search-results">
            <div className="top-nav-search-empty">No results for &ldquo;{query}&rdquo;</div>
          </div>
        ) : (
          <div
            className="top-nav-search-results"
            role="listbox"
            id={listId}
            aria-label="Search results"
            ref={listRef}
          >
            {results.map((entry, i) => (
              // Options take no focus: the field keeps it and points here with aria-activedescendant.
              <div
                key={entry.url}
                id={optionId(i)}
                role="option"
                aria-selected={i === active}
                className="top-nav-search-item"
                data-active={i === active ? 'true' : 'false'}
                data-index={i}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => navigate(entry)}
              >
                <div className="top-nav-search-item-title">{entry.title}</div>
                <div className="top-nav-search-item-meta">
                  <span className="top-nav-search-item-section">{entry.section}</span>
                  {entry.description && (
                    <span className="top-nav-search-item-desc">{entry.description}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}
    </div>
  );
}
