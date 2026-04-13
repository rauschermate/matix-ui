'use client';

import { useState, useMemo, useEffect } from 'react';
import { colors } from '@matix/tokens/colors.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';
import { fontFamily } from '@matix/tokens/typography.stylex';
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
};

// ── Presets ───────────────────────────────────────────────────────────────────

export const presets: Record<string, TokenState> = {
  zinc: {
    accent: '#18181b', accentFg: '#fafafa', accentHover: '#27272a', accentActive: '#3f3f46',
    bgBase: '#ffffff', bgSubtle: '#f4f4f5', fgBase: '#09090b', fgMuted: '#71717a',
    border: '#e4e4e7', radius: 6, fontSans: '', fontMono: '', elevation: 1,
  },
  blue: {
    accent: '#2563eb', accentFg: '#ffffff', accentHover: '#1d4ed8', accentActive: '#1e40af',
    bgBase: '#ffffff', bgSubtle: '#f8fafc', fgBase: '#0f172a', fgMuted: '#64748b',
    border: '#e2e8f0', radius: 8, fontSans: '', fontMono: '', elevation: 1,
  },
  green: {
    accent: '#16a34a', accentFg: '#ffffff', accentHover: '#15803d', accentActive: '#166534',
    bgBase: '#ffffff', bgSubtle: '#f0fdf4', fgBase: '#052e16', fgMuted: '#4b5563',
    border: '#d1d5db', radius: 6, fontSans: '', fontMono: '', elevation: 1,
  },
  orange: {
    accent: '#ea580c', accentFg: '#ffffff', accentHover: '#c2410c', accentActive: '#9a3412',
    bgBase: '#ffffff', bgSubtle: '#fff7ed', fgBase: '#1c1917', fgMuted: '#78716c',
    border: '#e7e5e4', radius: 10, fontSans: '', fontMono: '', elevation: 1,
  },
  rose: {
    accent: '#e11d48', accentFg: '#ffffff', accentHover: '#be123c', accentActive: '#9f1239',
    bgBase: '#ffffff', bgSubtle: '#fff1f2', fgBase: '#171717', fgMuted: '#737373',
    border: '#e5e5e5', radius: 12, fontSans: '', fontMono: '', elevation: 1,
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

export function CustomizePage() {
  const [tokens, setTokens] = useState<TokenState>(presets.zinc);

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
        <ControlsPanel tokens={tokens} onChange={setTokens} />
      </aside>
      <main className="customize-preview" style={previewStyle}>
        <ComponentPreview />
      </main>
    </div>
  );
}
