'use client';

import { useState } from 'react';
import { Palette, Check } from 'lucide-react';
import { IconButton } from '@matix/components/icon-button';
import { Popover } from '@matix/components/popover';
import { useSiteTheme } from '@/lib/use-site-theme';

export function ThemePicker() {
  const { themeId, setTheme, themes } = useSiteTheme();
  const [open, setOpen] = useState(false);
  const active = themes.find((t) => t.id === themeId);

  // A production build hides the experimental themes, which leaves one choice.
  if (themes.length < 2) return null;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        render={
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={`Theme: ${active?.name ?? 'Modern'}`}
            title={`Theme: ${active?.name ?? 'Modern'}`}
          />
        }
      >
        <Palette size={16} aria-hidden="true" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end">
          <Popover.Popup>
            <ul className="theme-picker-list" role="listbox" aria-label="Choose theme">
              {themes.map((t) => {
                const selected = t.id === themeId;
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      className="theme-picker-item"
                      onClick={() => {
                        setTheme(t.id);
                        setOpen(false);
                      }}
                    >
                      <span className="theme-picker-item-name">{t.name}</span>
                      {selected && <Check size={14} aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
