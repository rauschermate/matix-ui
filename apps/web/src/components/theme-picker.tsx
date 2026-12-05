'use client';

import { Palette, Check } from 'lucide-react';
import { IconButton } from '@matixui/components/icon-button';
import { Menu } from '@matixui/components/menu';
import { useSiteTheme } from '@/lib/use-site-theme';
import { styles } from './theme-picker.styles';

export function ThemePicker() {
  const { themeId, setTheme, themes } = useSiteTheme();
  const active = themes.find((t) => t.id === themeId);

  // A production build hides the experimental themes, which leaves one choice.
  if (themes.length < 2) return null;

  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={`Theme: ${active?.name ?? 'Swiss'}`}
            title={`Theme: ${active?.name ?? 'Swiss'}`}
          />
        }
      >
        <Palette size={16} aria-hidden="true" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={8} align="end">
          <Menu.Popup aria-label="Choose theme">
            <Menu.RadioGroup value={themeId} onValueChange={(value: string) => setTheme(value)}>
              {themes.map((t) => (
                <Menu.RadioItem key={t.id} value={t.id} sx={styles.item}>
                  {t.name}
                  <Menu.RadioItemIndicator>
                    <Check size={14} aria-hidden="true" />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
