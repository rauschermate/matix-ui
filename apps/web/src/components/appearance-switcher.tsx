'use client';

import { Sun, Moon } from 'lucide-react';
import { IconButton } from '@matixui/components/icon-button';
import { useAppearance } from '@/lib/use-appearance';

export function AppearanceSwitcher() {
  const [appearance, setAppearance] = useAppearance();
  const label = `Switch to ${appearance === 'light' ? 'dark' : 'light'} mode`;

  return (
    <IconButton
      variant="ghost"
      size="sm"
      onClick={() => setAppearance(appearance === 'light' ? 'dark' : 'light')}
      aria-label={label}
      title={label}
    >
      {appearance === 'light' ? (
        <Sun size={16} aria-hidden="true" />
      ) : (
        <Moon size={16} aria-hidden="true" />
      )}
    </IconButton>
  );
}
