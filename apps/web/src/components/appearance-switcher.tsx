'use client';

import { IconButton } from '@matixui/components/icon-button';
import { APPEARANCES, useAppearance } from '@/lib/use-appearance';

export function AppearanceSwitcher() {
  const [appearance, setAppearance] = useAppearance();
  const index = APPEARANCES.findIndex((a) => a.value === appearance);
  const { label: currentLabel, icon: Icon } = APPEARANCES[index];
  const next = APPEARANCES[(index + 1) % APPEARANCES.length];
  const label = `Appearance: ${currentLabel}. Switch to ${next.label}`;

  return (
    <IconButton
      variant="ghost"
      size="sm"
      onClick={() => setAppearance(next.value)}
      aria-label={label}
      title={label}
    >
      <Icon size={16} aria-hidden="true" />
    </IconButton>
  );
}
