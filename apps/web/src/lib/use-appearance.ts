'use client';

import { useCallback, useEffect, useState } from 'react';

export type Appearance = 'light' | 'dark';

const EVENT = 'appearancechange';

function readAppearance(): Appearance {
  const stored = localStorage.getItem('appearance');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * The header switcher and the mobile drawer both show the appearance state.
 * The event keeps the two in step, so `aria-pressed` and the labels do not go stale.
 */
export function useAppearance(): [Appearance, (next: Appearance) => void] {
  const [appearance, setAppearanceState] = useState<Appearance>('light');

  useEffect(() => {
    const sync = () => {
      const current = readAppearance();
      document.documentElement.setAttribute('data-appearance', current);
      setAppearanceState(current);
    };
    sync();
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  const setAppearance = useCallback((next: Appearance) => {
    document.documentElement.setAttribute('data-appearance', next);
    localStorage.setItem('appearance', next);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return [appearance, setAppearance];
}
