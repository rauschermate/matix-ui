'use client';

import { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { IconButton } from '@matix/components/icon-button';

type Appearance = 'light' | 'dark';

export function AppearanceSwitcher() {
  const [appearance, setAppearance] = useState<Appearance>('light');

  useEffect(() => {
    const stored = localStorage.getItem('appearance') as Appearance | null;
    const initial: Appearance =
      stored === 'light' || stored === 'dark'
        ? stored
        : window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
    setAppearance(initial);
    document.documentElement.setAttribute('data-appearance', initial);
  }, []);

  function toggle() {
    const next: Appearance = appearance === 'light' ? 'dark' : 'light';
    setAppearance(next);
    document.documentElement.setAttribute('data-appearance', next);
    localStorage.setItem('appearance', next);
  }

  return (
    <IconButton
      variant="ghost"
      size="sm"
      onClick={toggle}
      aria-label={`Switch to ${appearance === 'light' ? 'dark' : 'light'} mode`}
      title={appearance === 'light' ? 'Dark mode' : 'Light mode'}
    >
      {appearance === 'light' ? (
        <Sun size={16} aria-hidden="true" />
      ) : (
        <Moon size={16} aria-hidden="true" />
      )}
    </IconButton>
  );
}
