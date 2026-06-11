'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { modernTheme } from '@matix/tokens/themes/modern';
import { liquidGlassTheme } from '@matix/tokens/themes/liquid-glass';
import { neumorphTheme } from '@matix/tokens/themes/neumorph';
import { claymorphicTheme } from '@matix/tokens/themes/claymorphic';
import type { ThemeDefinition } from '@matix/tokens/themes/types';
import { resolveTokens } from '@/app/customize/token-resolver';

const themes: ThemeDefinition[] = [modernTheme, liquidGlassTheme, neumorphTheme, claymorphicTheme];
const STORAGE_KEY = 'theme';
const PREV_VARS_KEY = 'siteThemeVars';

export const SITE_THEMES = themes;

function detectAppearance(): 'light' | 'dark' {
  const attr = document.documentElement.getAttribute('data-appearance');
  if (attr === 'dark') return 'dark';
  if (attr === 'light') return 'light';
  const stored = localStorage.getItem('appearance');
  if (stored === 'dark') return 'dark';
  if (stored === 'light') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyThemeVars(themeId: string) {
  const html = document.documentElement;
  const theme = themes.find((t) => t.id === themeId) ?? modernTheme;
  const isDark = detectAppearance() === 'dark';
  const tokens = isDark ? theme.tokens.dark : theme.tokens.light;
  const resolved = resolveTokens(tokens);

  const prev = html.dataset[PREV_VARS_KEY];
  if (prev) {
    for (const name of Object.keys(JSON.parse(prev))) {
      html.style.removeProperty(name);
    }
  }
  for (const [name, value] of Object.entries(resolved)) {
    html.style.setProperty(name, value);
  }
  html.dataset[PREV_VARS_KEY] = JSON.stringify(resolved);
  html.setAttribute('data-theme', themeId);
}

export function useSiteTheme() {
  const [themeId, setThemeId] = useState<string>('modern');
  const themeIdRef = useRef(themeId);
  themeIdRef.current = themeId;

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const initial = stored && themes.some((t) => t.id === stored) ? stored : 'modern';
    setThemeId(initial);
    applyThemeVars(initial);

    const reapply = () => applyThemeVars(themeIdRef.current);
    const observer = new MutationObserver(reapply);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-appearance'],
    });
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    mql.addEventListener('change', reapply);
    return () => {
      observer.disconnect();
      mql.removeEventListener('change', reapply);
    };
  }, []);

  const setTheme = useCallback((next: string) => {
    if (!themes.some((t) => t.id === next)) return;
    setThemeId(next);
    localStorage.setItem(STORAGE_KEY, next);
    applyThemeVars(next);
  }, []);

  return { themeId, setTheme, themes };
}
