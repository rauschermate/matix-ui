'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { SearchEntry } from '@/lib/search-index';

interface TopNavSearchProps {
  index: SearchEntry[];
}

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

export function TopNavSearch({ index }: TopNavSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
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
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${active}"]`,
    );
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
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  const showDropdown = open && query.trim().length > 0;

  return (
    <div className="top-nav-search" ref={wrapRef}>
      <svg className="top-nav-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <line x1="16.5" y1="16.5" x2="21" y2="21" />
      </svg>
      <input
        ref={inputRef}
        type="search"
        className="top-nav-search-input"
        placeholder="Search..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        aria-label="Search"
        aria-autocomplete="list"
        aria-expanded={showDropdown}
      />
      <kbd className="top-nav-search-kbd" aria-hidden="true">⌘K</kbd>
      {showDropdown && (
        <div className="top-nav-search-results" role="listbox" ref={listRef}>
          {results.length === 0 ? (
            <div className="top-nav-search-empty">No results for &ldquo;{query}&rdquo;</div>
          ) : (
            results.map((entry, i) => (
              <button
                key={entry.url}
                type="button"
                role="option"
                aria-selected={i === active}
                className="top-nav-search-item"
                data-active={i === active ? 'true' : 'false'}
                data-index={i}
                onMouseEnter={() => setActive(i)}
                onClick={() => navigate(entry)}
              >
                <div className="top-nav-search-item-title">{entry.title}</div>
                <div className="top-nav-search-item-meta">
                  <span className="top-nav-search-item-section">{entry.section}</span>
                  {entry.description && (
                    <span className="top-nav-search-item-desc">{entry.description}</span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
