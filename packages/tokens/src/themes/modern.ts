import type { ThemeDefinition } from './types';
import { chartPaletteLight, chartPaletteDark } from './chart-palette';

function adjustLightness(hex: string, amount: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const clamp = (v: number) => Math.min(255, Math.max(0, Math.round(v)));
  return `#${[r, g, b]
    .map((c) =>
      clamp(c + (255 - c) * amount)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

function scaleShadow(base: string, multiplier: number): string {
  if (multiplier === 0) return 'none';
  return base.replace(
    /rgba\(0,0,0,([\d.]+)\)/g,
    (_m, opacity) => `rgba(0,0,0,${Math.min(1, parseFloat(opacity) * multiplier).toFixed(2)})`,
  );
}

export const modernTheme: ThemeDefinition = {
  id: 'modern',
  name: 'Modern',
  description: 'Clean, solid surfaces with subtle shadows',
  tokens: {
    light: {
      'colors.accent': '#18181b',
      'colors.accentFg': '#fafafa',
      'colors.accentHover': '#27272a',
      'colors.accentActive': '#3f3f46',
      'colors.bgBase': '#ffffff',
      'colors.bgSubtle': '#f4f4f5',
      'colors.fgBase': '#09090b',
      'colors.fgMuted': '#71717a',
      'colors.border': '#e4e4e7',
      'surface.bg': '#ffffff',
      'surface.bgSubtle': '#f4f4f5',
      'surface.blur': 'none',
      'surface.borderColor': '#e4e4e7',
      'surface.borderWidth': '1px',
      'surface.shadow': 'none',
      'surface.innerGlow': 'none',
      ...chartPaletteLight,
    },
    dark: {
      'colors.accent': '#fafafa',
      'colors.accentFg': '#09090b',
      'colors.accentHover': '#e4e4e7',
      'colors.accentActive': '#d4d4d8',
      'colors.bgBase': '#09090b',
      'colors.bgSubtle': '#18181b',
      'colors.fgBase': '#fafafa',
      'colors.fgMuted': '#a1a1aa',
      'colors.border': '#27272a',
      'surface.bg': '#09090b',
      'surface.bgSubtle': '#18181b',
      'surface.blur': 'none',
      'surface.borderColor': '#27272a',
      'surface.borderWidth': '1px',
      'surface.shadow': 'none',
      'surface.innerGlow': 'none',
      ...chartPaletteDark,
    },
  },
  controls: [
    {
      type: 'color',
      key: 'accent',
      label: 'Primary',
      token: 'colors.accent',
      derive: {
        'colors.accentHover': (v) => adjustLightness(v, 0.1),
        'colors.accentActive': (v) => adjustLightness(v, 0.2),
      },
    },
    { type: 'color', key: 'accentFg', label: 'Primary foreground', token: 'colors.accentFg' },
    { type: 'color', key: 'bgBase', label: 'Background', token: 'colors.bgBase' },
    { type: 'color', key: 'bgSubtle', label: 'Subtle background', token: 'colors.bgSubtle' },
    { type: 'color', key: 'fgBase', label: 'Text', token: 'colors.fgBase' },
    { type: 'color', key: 'fgMuted', label: 'Muted text', token: 'colors.fgMuted' },
    { type: 'color', key: 'border', label: 'Border', token: 'colors.border' },
    {
      type: 'slider',
      key: 'radius',
      label: 'Border Radius',
      min: 0,
      max: 20,
      step: 1,
      unit: 'px',
      defaultValue: 6,
      tokens: {
        'radii.sm': (v) => `${Math.round(v * 0.67)}px`,
        'radii.md': (v) => `${v}px`,
        'radii.lg': (v) => `${Math.round(v * 1.33)}px`,
        'radii.xl': (v) => `${Math.round(v * 2)}px`,
        'radii.2xl': (v) => `${Math.round(v * 2.67)}px`,
      },
      format: (v) => `${v}px`,
    },
    {
      type: 'slider',
      key: 'elevation',
      label: 'Elevation',
      min: 0,
      max: 3,
      step: 0.1,
      unit: '',
      defaultValue: 1,
      tokens: {
        'shadows.xs': (v) => scaleShadow('0 1px 2px 0 rgba(0,0,0,0.06)', v),
        'shadows.sm': (v) =>
          scaleShadow('0 1px 3px 0 rgba(0,0,0,0.10), 0 1px 2px -1px rgba(0,0,0,0.06)', v),
        'shadows.md': (v) =>
          scaleShadow('0 4px 6px -1px rgba(0,0,0,0.08), 0 2px 4px -2px rgba(0,0,0,0.06)', v),
        'shadows.lg': (v) =>
          scaleShadow('0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.05)', v),
        'shadows.xl': (v) =>
          scaleShadow('0 20px 25px -5px rgba(0,0,0,0.08), 0 8px 10px -6px rgba(0,0,0,0.04)', v),
      },
      format: (v) => (v === 0 ? 'None' : v <= 1 ? 'Low' : v <= 2 ? 'Med' : 'High'),
    },
  ],
  presets: {
    zinc: {
      label: 'Zinc',
      swatch: '#18181b',
      light: {
        'colors.accent': '#18181b',
        'colors.accentFg': '#fafafa',
        'colors.accentHover': '#27272a',
        'colors.accentActive': '#3f3f46',
        'colors.bgBase': '#ffffff',
        'colors.bgSubtle': '#f4f4f5',
        'colors.fgBase': '#09090b',
        'colors.fgMuted': '#71717a',
        'colors.border': '#e4e4e7',
      },
      dark: {
        'colors.accent': '#fafafa',
        'colors.accentFg': '#09090b',
        'colors.accentHover': '#e4e4e7',
        'colors.accentActive': '#d4d4d8',
        'colors.bgBase': '#09090b',
        'colors.bgSubtle': '#18181b',
        'colors.fgBase': '#fafafa',
        'colors.fgMuted': '#a1a1aa',
        'colors.border': '#27272a',
      },
    },
    blue: {
      label: 'Blue',
      swatch: '#2563eb',
      light: {
        'colors.accent': '#2563eb',
        'colors.accentFg': '#ffffff',
        'colors.accentHover': '#1d4ed8',
        'colors.accentActive': '#1e40af',
        'colors.bgBase': '#ffffff',
        'colors.bgSubtle': '#f8fafc',
        'colors.fgBase': '#0f172a',
        'colors.fgMuted': '#64748b',
        'colors.border': '#e2e8f0',
      },
      dark: {
        'colors.accent': '#3b82f6',
        'colors.accentFg': '#ffffff',
        'colors.accentHover': '#60a5fa',
        'colors.accentActive': '#93bbfd',
        'colors.bgBase': '#020617',
        'colors.bgSubtle': '#0f172a',
        'colors.fgBase': '#f8fafc',
        'colors.fgMuted': '#94a3b8',
        'colors.border': '#1e293b',
      },
    },
    green: {
      label: 'Green',
      swatch: '#16a34a',
      light: {
        'colors.accent': '#16a34a',
        'colors.accentFg': '#ffffff',
        'colors.accentHover': '#15803d',
        'colors.accentActive': '#166534',
        'colors.bgBase': '#ffffff',
        'colors.bgSubtle': '#f0fdf4',
        'colors.fgBase': '#052e16',
        'colors.fgMuted': '#4b5563',
        'colors.border': '#d1d5db',
      },
      dark: {
        'colors.accent': '#22c55e',
        'colors.accentFg': '#ffffff',
        'colors.accentHover': '#4ade80',
        'colors.accentActive': '#86efac',
        'colors.bgBase': '#052e16',
        'colors.bgSubtle': '#14532d',
        'colors.fgBase': '#f0fdf4',
        'colors.fgMuted': '#86efac',
        'colors.border': '#166534',
      },
    },
    orange: {
      label: 'Orange',
      swatch: '#ea580c',
      light: {
        'colors.accent': '#ea580c',
        'colors.accentFg': '#ffffff',
        'colors.accentHover': '#c2410c',
        'colors.accentActive': '#9a3412',
        'colors.bgBase': '#ffffff',
        'colors.bgSubtle': '#fff7ed',
        'colors.fgBase': '#1c1917',
        'colors.fgMuted': '#78716c',
        'colors.border': '#e7e5e4',
      },
      dark: {
        'colors.accent': '#f97316',
        'colors.accentFg': '#ffffff',
        'colors.accentHover': '#fb923c',
        'colors.accentActive': '#fdba74',
        'colors.bgBase': '#1c1917',
        'colors.bgSubtle': '#292524',
        'colors.fgBase': '#fafaf9',
        'colors.fgMuted': '#a8a29e',
        'colors.border': '#44403c',
      },
    },
    rose: {
      label: 'Rose',
      swatch: '#e11d48',
      light: {
        'colors.accent': '#e11d48',
        'colors.accentFg': '#ffffff',
        'colors.accentHover': '#be123c',
        'colors.accentActive': '#9f1239',
        'colors.bgBase': '#ffffff',
        'colors.bgSubtle': '#fff1f2',
        'colors.fgBase': '#171717',
        'colors.fgMuted': '#737373',
        'colors.border': '#e5e5e5',
      },
      dark: {
        'colors.accent': '#fb7185',
        'colors.accentFg': '#1c1917',
        'colors.accentHover': '#fda4af',
        'colors.accentActive': '#fecdd3',
        'colors.bgBase': '#171717',
        'colors.bgSubtle': '#262626',
        'colors.fgBase': '#fafafa',
        'colors.fgMuted': '#a3a3a3',
        'colors.border': '#404040',
      },
    },
  },
};
