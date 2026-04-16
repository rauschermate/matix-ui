'use client';

import { useState, useMemo, useEffect } from 'react';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';
import { fontSize, fontFamily } from '@matix/tokens/typography.stylex';
import { ControlsPanel } from './controls-panel';
import { ComponentPreview } from './component-preview';

/** Google Fonts URL mapping for fonts we offer */
const googleFontUrls: Record<string, string> = {
  '"Inter", system-ui, sans-serif': 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
  '"Nunito", system-ui, sans-serif': 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700&display=swap',
  '"Plus Jakarta Sans", system-ui, sans-serif': 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
  '"JetBrains Mono", monospace': 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap',
  '"Fira Code", monospace': 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&display=swap',
  '"Source Code Pro", monospace': 'https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@400;500;600;700&display=swap',
};

// ── Types ────────────────────────────────────────────────────────────────────

export type Density = 'compact' | 'regular' | 'comfortable';

export type TokenState = {
  accent: string;
  accentFg: string;
  accentHover: string;
  accentActive: string;
  bgBase: string;
  bgSubtle: string;
  fgBase: string;
  fgMuted: string;
  border: string;
  radius: number;
  fontSans: string;
  fontMono: string;
  elevation: number;
  density: Density;
};

// ── Presets ───────────────────────────────────────────────────────────────────

type PresetColors = Pick<TokenState, 'accent' | 'accentFg' | 'accentHover' | 'accentActive' | 'bgBase' | 'bgSubtle' | 'fgBase' | 'fgMuted' | 'border'>;

type Preset = {
  light: PresetColors;
  dark: PresetColors;
  radius: number;
  elevation: number;
};

export const presets: Record<string, Preset> = {
  zinc: {
    light: {
      accent: '#18181b', accentFg: '#fafafa', accentHover: '#27272a', accentActive: '#3f3f46',
      bgBase: '#ffffff', bgSubtle: '#f4f4f5', fgBase: '#09090b', fgMuted: '#71717a', border: '#e4e4e7',
    },
    dark: {
      accent: '#fafafa', accentFg: '#09090b', accentHover: '#e4e4e7', accentActive: '#d4d4d8',
      bgBase: '#09090b', bgSubtle: '#18181b', fgBase: '#fafafa', fgMuted: '#a1a1aa', border: '#27272a',
    },
    radius: 6, elevation: 1,
  },
  blue: {
    light: {
      accent: '#2563eb', accentFg: '#ffffff', accentHover: '#1d4ed8', accentActive: '#1e40af',
      bgBase: '#ffffff', bgSubtle: '#f8fafc', fgBase: '#0f172a', fgMuted: '#64748b', border: '#e2e8f0',
    },
    dark: {
      accent: '#3b82f6', accentFg: '#ffffff', accentHover: '#60a5fa', accentActive: '#93bbfd',
      bgBase: '#020617', bgSubtle: '#0f172a', fgBase: '#f8fafc', fgMuted: '#94a3b8', border: '#1e293b',
    },
    radius: 8, elevation: 1,
  },
  green: {
    light: {
      accent: '#16a34a', accentFg: '#ffffff', accentHover: '#15803d', accentActive: '#166534',
      bgBase: '#ffffff', bgSubtle: '#f0fdf4', fgBase: '#052e16', fgMuted: '#4b5563', border: '#d1d5db',
    },
    dark: {
      accent: '#22c55e', accentFg: '#ffffff', accentHover: '#4ade80', accentActive: '#86efac',
      bgBase: '#052e16', bgSubtle: '#14532d', fgBase: '#f0fdf4', fgMuted: '#86efac', border: '#166534',
    },
    radius: 6, elevation: 1,
  },
  orange: {
    light: {
      accent: '#ea580c', accentFg: '#ffffff', accentHover: '#c2410c', accentActive: '#9a3412',
      bgBase: '#ffffff', bgSubtle: '#fff7ed', fgBase: '#1c1917', fgMuted: '#78716c', border: '#e7e5e4',
    },
    dark: {
      accent: '#f97316', accentFg: '#ffffff', accentHover: '#fb923c', accentActive: '#fdba74',
      bgBase: '#1c1917', bgSubtle: '#292524', fgBase: '#fafaf9', fgMuted: '#a8a29e', border: '#44403c',
    },
    radius: 10, elevation: 1,
  },
  rose: {
    light: {
      accent: '#e11d48', accentFg: '#ffffff', accentHover: '#be123c', accentActive: '#9f1239',
      bgBase: '#ffffff', bgSubtle: '#fff1f2', fgBase: '#171717', fgMuted: '#737373', border: '#e5e5e5',
    },
    dark: {
      accent: '#fb7185', accentFg: '#1c1917', accentHover: '#fda4af', accentActive: '#fecdd3',
      bgBase: '#171717', bgSubtle: '#262626', fgBase: '#fafafa', fgMuted: '#a3a3a3', border: '#404040',
    },
    radius: 12, elevation: 1,
  },
};

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Extract CSS custom property name from a StyleX var reference, e.g. "var(--xABC)" → "--xABC" */
function varName(token: string): string {
  const s = String(token);
  if (s.startsWith('var(')) return s.slice(4, -1);
  return s;
}

// ── Component ────────────────────────────────────────────────────────────────

/** Generate shadow value at a given elevation multiplier */
function scaleShadow(base: string, multiplier: number): string {
  if (multiplier === 0) return 'none';
  return base.replace(/rgba\(0,0,0,([\d.]+)\)/g, (_match, opacity) => {
    return `rgba(0,0,0,${Math.min(1, parseFloat(opacity) * multiplier).toFixed(2)})`;
  });
}

function resolvePreset(preset: Preset, isDark: boolean): TokenState {
  const c = isDark ? preset.dark : preset.light;
  return { ...c, radius: preset.radius, fontSans: '', fontMono: '', elevation: preset.elevation, density: 'regular' };
}

function useIsDark() {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    function check() {
      const attr = document.documentElement.getAttribute('data-theme');
      if (attr === 'dark') return true;
      if (attr === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    setIsDark(check());
    const observer = new MutationObserver(() => setIsDark(check()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => setIsDark(check());
    mql.addEventListener('change', handler);
    return () => { observer.disconnect(); mql.removeEventListener('change', handler); };
  }, []);
  return isDark;
}

export function CustomizePage() {
  const isDark = useIsDark();
  const [tokens, setTokens] = useState<TokenState>(() => resolvePreset(presets.zinc, false));
  const [activePreset, setActivePreset] = useState('zinc');

  // Re-apply preset colors when theme changes
  useEffect(() => {
    const preset = presets[activePreset];
    if (preset) {
      setTokens((prev) => ({ ...prev, ...resolvePreset(preset, isDark), fontSans: prev.fontSans, fontMono: prev.fontMono, elevation: prev.elevation, radius: prev.radius, density: prev.density }));
    }
  }, [isDark, activePreset]);

  // Load Google Fonts dynamically
  useEffect(() => {
    const fonts = [tokens.fontSans, tokens.fontMono].filter(Boolean);
    fonts.forEach((font) => {
      const url = googleFontUrls[font];
      if (!url) return;
      const id = `gfont-${font.replace(/[^a-z]/gi, '')}`;
      if (document.getElementById(id)) return;
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = url;
      document.head.appendChild(link);
    });
  }, [tokens.fontSans, tokens.fontMono]);

  const previewStyle = useMemo(() => {
    const s: Record<string, string> = {};

    // StyleX compiled vars (used by @matix/components)
    s[varName(colors.accent as unknown as string)] = tokens.accent;
    s[varName(colors.accentFg as unknown as string)] = tokens.accentFg;
    s[varName(colors.accentHover as unknown as string)] = tokens.accentHover;
    s[varName(colors.accentActive as unknown as string)] = tokens.accentActive;
    s[varName(colors.bgBase as unknown as string)] = tokens.bgBase;
    s[varName(colors.bgSubtle as unknown as string)] = tokens.bgSubtle;
    s[varName(colors.fgBase as unknown as string)] = tokens.fgBase;
    s[varName(colors.fgMuted as unknown as string)] = tokens.fgMuted;
    s[varName(colors.border as unknown as string)] = tokens.border;

    // Radii: scale from base
    const r = tokens.radius;
    s[varName(radii.sm as unknown as string)] = `${Math.round(r * 0.67)}px`;
    s[varName(radii.md as unknown as string)] = `${r}px`;
    s[varName(radii.lg as unknown as string)] = `${Math.round(r * 1.33)}px`;
    s[varName(radii.xl as unknown as string)] = `${Math.round(r * 2)}px`;
    s[varName(radii['2xl'] as unknown as string)] = `${Math.round(r * 2.67)}px`;

    // Shadows: scale opacity based on elevation
    const e = tokens.elevation;
    s[varName(shadows.xs as unknown as string)] = scaleShadow('0 1px 2px 0 rgba(0,0,0,0.06)', e);
    s[varName(shadows.sm as unknown as string)] = scaleShadow('0 1px 3px 0 rgba(0,0,0,0.10), 0 1px 2px -1px rgba(0,0,0,0.06)', e);
    s[varName(shadows.md as unknown as string)] = scaleShadow('0 4px 6px -1px rgba(0,0,0,0.08), 0 2px 4px -2px rgba(0,0,0,0.06)', e);
    s[varName(shadows.lg as unknown as string)] = scaleShadow('0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.05)', e);
    s[varName(shadows.xl as unknown as string)] = scaleShadow('0 20px 25px -5px rgba(0,0,0,0.08), 0 8px 10px -6px rgba(0,0,0,0.04)', e);

    // Density: scale spacing and font sizes
    const densityFactor = tokens.density === 'compact' ? 0.75 : tokens.density === 'comfortable' ? 1.25 : 1;
    if (densityFactor !== 1) {
      const spacingDefaults: Record<string, number> = {
        '0': 0, '0.5': 2, '1': 4, '1.5': 6, '2': 8, '2.5': 10,
        '3': 12, '3.5': 14, '4': 16, '5': 20, '6': 24, '7': 28,
        '8': 32, '9': 36, '10': 40, '12': 48, '14': 56, '16': 64, '20': 80, '24': 96,
      };
      for (const [key, base] of Object.entries(spacingDefaults)) {
        s[varName(spacing[key as keyof typeof spacing] as unknown as string)] = `${Math.round(base * densityFactor)}px`;
      }

      // Scale body font sizes (xs–lg); leave headings (xl+) unchanged
      const fontSizeDefaults: Record<string, number> = {
        xs: 12, sm: 13, base: 14, md: 15, lg: 16,
      };
      const fontScaleFactor = tokens.density === 'compact' ? 0.93 : 1.07;
      for (const [key, base] of Object.entries(fontSizeDefaults)) {
        s[varName(fontSize[key as keyof typeof fontSize] as unknown as string)] = `${Math.round(base * fontScaleFactor)}px`;
      }
    }

    // Fonts: set CSS variables + direct font-family for inheritance
    if (tokens.fontSans) {
      s[varName(fontFamily.sans as unknown as string)] = tokens.fontSans;
      s['--font-sans'] = tokens.fontSans;
      s['fontFamily'] = tokens.fontSans;
    }
    if (tokens.fontMono) {
      s[varName(fontFamily.mono as unknown as string)] = tokens.fontMono;
      s['--font-mono'] = tokens.fontMono;
    }

    // Also set globals.css vars (used by site chrome within the preview)
    s['--accent'] = tokens.accent;
    s['--accent-fg'] = tokens.accentFg;
    s['--bg-base'] = tokens.bgBase;
    s['--bg-subtle'] = tokens.bgSubtle;
    s['--fg-base'] = tokens.fgBase;
    s['--fg-muted'] = tokens.fgMuted;
    s['--border'] = tokens.border;
    s['--radius'] = `${r}px`;
    s['--ring'] = tokens.accent;

    return s;
  }, [tokens]);

  return (
    <div className="customize-layout">
      <aside className="customize-panel">
        <ControlsPanel tokens={tokens} onChange={setTokens} onPreset={setActivePreset} isDark={isDark} />
      </aside>
      <main className="customize-preview" style={previewStyle}>
        <ComponentPreview />
      </main>
    </div>
  );
}
