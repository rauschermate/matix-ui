'use client';

import { useEffect, useRef, useState } from 'react';
import { Select, SelectItem } from '@matix/components/select';
import { modernTheme } from '@matix/tokens/themes/modern';
import { liquidGlassTheme } from '@matix/tokens/themes/liquid-glass';
import { neumorphTheme } from '@matix/tokens/themes/neumorph';
import type { ThemeDefinition } from '@matix/tokens/themes/types';
import { resolveTokens } from '@/app/customize/token-resolver';

const themes: ThemeDefinition[] = [modernTheme, liquidGlassTheme, neumorphTheme];

const STORAGE_KEY = 'docs-preview-theme';
const GLASS_CLASS = 'docs-main-glass';
const NEUMORPH_CLASS = 'docs-main-neumorph';
const PREV_VARS_KEY = 'docsThemeVars';

function applyTheme(themeId: string, isDark: boolean) {
  const main = document.querySelector<HTMLElement>('.docs-main');
  if (!main) return;
  const theme = themes.find((t) => t.id === themeId) ?? modernTheme;
  const tokens = isDark ? theme.tokens.dark : theme.tokens.light;
  const resolved = resolveTokens(tokens);

  const prev = main.dataset[PREV_VARS_KEY];
  if (prev) {
    for (const name of Object.keys(JSON.parse(prev))) {
      main.style.removeProperty(name);
    }
  }
  for (const [name, value] of Object.entries(resolved)) {
    main.style.setProperty(name, value);
  }
  main.dataset[PREV_VARS_KEY] = JSON.stringify(resolved);
  main.classList.toggle(GLASS_CLASS, themeId === 'liquid-glass');
  main.classList.toggle(NEUMORPH_CLASS, themeId === 'neumorph');
}

function detectDark(): boolean {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark') return true;
  if (attr === 'light') return false;
  const stored = localStorage.getItem('theme');
  if (stored === 'dark') return true;
  if (stored === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function DocsThemeSelector() {
  const [themeId, setThemeId] = useState<string>('modern');
  const themeIdRef = useRef(themeId);
  themeIdRef.current = themeId;

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const initial = stored && themes.some((t) => t.id === stored) ? stored : 'modern';
    setThemeId(initial);
    applyTheme(initial, detectDark());

    const reapply = () => applyTheme(themeIdRef.current, detectDark());
    const observer = new MutationObserver(reapply);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    mql.addEventListener('change', reapply);
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'theme' || e.key === STORAGE_KEY) reapply();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      observer.disconnect();
      mql.removeEventListener('change', reapply);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  function handleChange(value: string) {
    setThemeId(value);
    localStorage.setItem(STORAGE_KEY, value);
    applyTheme(value, detectDark());
  }

  return (
    <div className="sidebar-theme-selector">
      <p className="sidebar-heading">Preview theme</p>
      <Select value={themeId} onValueChange={handleChange}>
        {themes.map((t) => (
          <SelectItem key={t.id} value={t.id}>
            {t.name}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}
