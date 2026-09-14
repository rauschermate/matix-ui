'use client';

import { useEffect, useState } from 'react';

/**
 * Tracks the appearance the site is actually showing.
 *
 * `data-appearance` is the explicit toggle and wins; without it the OS setting
 * decides, so both have to be watched. Starts false so the server render and
 * the first client render agree — the effect corrects it immediately after.
 */
export function useIsDark(): boolean {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    function check() {
      const attr = document.documentElement.getAttribute('data-appearance');
      if (attr === 'dark') return true;
      if (attr === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    setIsDark(check());
    const observer = new MutationObserver(() => setIsDark(check()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-appearance'],
    });
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => setIsDark(check());
    mql.addEventListener('change', handler);
    return () => {
      observer.disconnect();
      mql.removeEventListener('change', handler);
    };
  }, []);
  return isDark;
}
