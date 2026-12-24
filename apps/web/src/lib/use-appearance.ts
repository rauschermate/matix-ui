'use client';

import { useSyncExternalStore } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

export type Appearance = 'light' | 'dark' | 'system';

export const APPEARANCES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
] as const;

const STORAGE_KEY = 'appearance';
const EVENT = 'appearancechange';

function readAppearance(): Appearance {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'light' || stored === 'dark' ? stored : 'system';
}

// `data-appearance` always holds the resolved mode, never `system`: some theme
// rules in globals.css match only the attribute and have no media query.
function applyAppearance() {
  const appearance = readAppearance();
  const systemMode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.setAttribute(
    'data-appearance',
    appearance === 'system' ? systemMode : appearance,
  );
}

function subscribe(listener: () => void): () => void {
  const sync = () => {
    applyAppearance();
    listener();
  };
  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  applyAppearance();
  window.addEventListener(EVENT, sync);
  window.addEventListener('storage', sync);
  mql.addEventListener('change', sync);
  return () => {
    window.removeEventListener(EVENT, sync);
    window.removeEventListener('storage', sync);
    mql.removeEventListener('change', sync);
  };
}

function setAppearance(next: Appearance) {
  localStorage.setItem(STORAGE_KEY, next);
  window.dispatchEvent(new Event(EVENT));
}

const getServerAppearance = (): Appearance => 'system';

/**
 * The header switcher and the mobile drawer both show the appearance state.
 * The event keeps the two in step, so `aria-pressed` and the labels do not go stale.
 */
export function useAppearance(): [Appearance, (next: Appearance) => void] {
  const appearance = useSyncExternalStore(subscribe, readAppearance, getServerAppearance);
  return [appearance, setAppearance];
}
