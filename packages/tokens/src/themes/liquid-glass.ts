import type { ThemeDefinition } from './types';
import { chartPaletteLight, chartPaletteDark } from './chart-palette';

function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}

export const liquidGlassTheme: ThemeDefinition = {
  id: 'liquid-glass',
  name: 'Liquid Glass',
  description: 'Frosted glass surfaces with backdrop blur and soft glowing borders',
  tokens: {
    light: {
      // Surface — thin frosted glass. Restrained blur/saturation so the
      // backdrop stays legible through surfaces; edge light is bright-only
      // (a dark inset reads as a bevel, not glass).
      'surface.bg': 'rgba(255, 255, 255, 0.45)',
      'surface.bgSubtle': 'rgba(255, 255, 255, 0.3)',
      'surface.blur': 'blur(10px) saturate(1.25)',
      'surface.borderColor': 'rgba(255, 255, 255, 0.5)',
      'surface.borderWidth': '1px',
      'surface.shadow': '0 10px 40px rgba(0, 0, 0, 0.1)',
      'surface.innerGlow':
        'inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.12)',
      // Colors — slightly tinted for glass feel
      'colors.accent': '#0071e3',
      'colors.accentFg': '#ffffff',
      'colors.accentHover': '#0077ed',
      'colors.accentActive': '#006edb',
      'colors.bgBase': '#f5f5f7',
      'colors.bgSubtle': '#ebebed',
      'colors.fgBase': '#1d1d1f',
      'colors.fgMuted': '#6e6e73',
      'colors.border': 'rgba(0, 0, 0, 0.08)',
      'colors.overlay': 'rgba(0, 0, 0, 0.2)',
      // Shadows — softer and more diffuse
      'shadows.sm': '0 2px 16px rgba(0, 0, 0, 0.04)',
      'shadows.md': '0 4px 24px rgba(0, 0, 0, 0.06)',
      'shadows.lg': '0 8px 32px rgba(0, 0, 0, 0.06)',
      'shadows.xl': '0 16px 48px rgba(0, 0, 0, 0.06)',
      // Radii — rounder for glass aesthetic
      'radii.lg': '16px',
      'radii.xl': '20px',
      'radii.2xl': '24px',
      ...chartPaletteLight,
    },
    dark: {
      // Surface — dark thin glass (same bright-only edge, lower alphas)
      'surface.bg': 'rgba(28, 28, 30, 0.52)',
      'surface.bgSubtle': 'rgba(44, 44, 46, 0.4)',
      'surface.blur': 'blur(14px) saturate(1.25)',
      'surface.borderColor': 'rgba(255, 255, 255, 0.12)',
      'surface.borderWidth': '1px',
      'surface.shadow': '0 10px 40px rgba(0, 0, 0, 0.35)',
      'surface.innerGlow':
        'inset 0 1px 0 rgba(255, 255, 255, 0.25), inset 0 0 0 1px rgba(255, 255, 255, 0.08)',
      // Colors — Apple dark palette
      'colors.accent': '#0a84ff',
      'colors.accentFg': '#ffffff',
      'colors.accentHover': '#409cff',
      'colors.accentActive': '#64b5f6',
      'colors.bgBase': '#1c1c1e',
      'colors.bgSubtle': '#2c2c2e',
      'colors.fgBase': '#f5f5f7',
      'colors.fgMuted': '#98989d',
      'colors.border': 'rgba(255, 255, 255, 0.08)',
      'colors.overlay': 'rgba(0, 0, 0, 0.4)',
      // Shadows — deeper for dark glass
      'shadows.sm': '0 2px 16px rgba(0, 0, 0, 0.2)',
      'shadows.md': '0 4px 24px rgba(0, 0, 0, 0.25)',
      'shadows.lg': '0 8px 32px rgba(0, 0, 0, 0.3)',
      'shadows.xl': '0 16px 48px rgba(0, 0, 0, 0.3)',
      // Radii
      'radii.lg': '16px',
      'radii.xl': '20px',
      'radii.2xl': '24px',
      ...chartPaletteDark,
    },
  },
  controls: [
    {
      type: 'slider',
      key: 'blur',
      label: 'Blur Intensity',
      min: 4,
      max: 24,
      step: 2,
      unit: 'px',
      defaultValue: 10,
      tokens: {
        'surface.blur': (v) => `blur(${v}px) saturate(1.25)`,
      },
      format: (v) => `${v}px`,
    },
    {
      type: 'slider',
      key: 'opacity',
      label: 'Surface Opacity',
      min: 0.2,
      max: 0.85,
      step: 0.05,
      unit: '',
      defaultValue: 0.45,
      tokens: {
        'surface.bg': (v) => `rgba(255, 255, 255, ${v})`,
      },
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      type: 'slider',
      key: 'borderGlow',
      label: 'Border Glow',
      min: 0,
      max: 1,
      step: 0.05,
      unit: '',
      defaultValue: 0.5,
      tokens: {
        'surface.borderColor': (v) => `rgba(255, 255, 255, ${v})`,
      },
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      type: 'color',
      key: 'tint',
      label: 'Glass Tint',
      token: 'colors.accent',
      derive: {
        'colors.accentHover': (v) => {
          const rgb = hexToRgb(v);
          return `rgba(${rgb}, 0.85)`;
        },
      },
    },
    {
      type: 'slider',
      key: 'radius',
      label: 'Border Radius',
      min: 8,
      max: 28,
      step: 1,
      unit: 'px',
      defaultValue: 16,
      tokens: {
        'radii.sm': (v) => `${Math.round(v * 0.5)}px`,
        'radii.md': (v) => `${Math.round(v * 0.67)}px`,
        'radii.lg': (v) => `${v}px`,
        'radii.xl': (v) => `${Math.round(v * 1.25)}px`,
        'radii.2xl': (v) => `${Math.round(v * 1.5)}px`,
      },
      format: (v) => `${v}px`,
    },
  ],
  presets: {
    zinc: {
      label: 'Zinc',
      swatch: '#52525b',
      light: {
        'colors.accent': '#3f3f46',
        'colors.bgBase': '#f4f4f5',
        'surface.bg': 'rgba(250, 250, 250, 0.45)',
        'surface.borderColor': 'rgba(63, 63, 70, 0.15)',
      },
      dark: {
        'colors.accent': '#e4e4e7',
        'colors.bgBase': '#18181b',
        'surface.bg': 'rgba(39, 39, 42, 0.52)',
        'surface.borderColor': 'rgba(228, 228, 231, 0.1)',
      },
    },
    frost: {
      label: 'Frost',
      swatch: '#0071e3',
      light: {
        'colors.accent': '#0071e3',
        'colors.bgBase': '#f5f5f7',
        'surface.bg': 'rgba(255, 255, 255, 0.45)',
      },
      dark: {
        'colors.accent': '#0a84ff',
        'colors.bgBase': '#1c1c1e',
        'surface.bg': 'rgba(28, 28, 30, 0.55)',
      },
    },
    sapphire: {
      label: 'Sapphire',
      swatch: '#5856d6',
      light: {
        'colors.accent': '#5856d6',
        'colors.bgBase': '#f0f0ff',
        'surface.bg': 'rgba(240, 240, 255, 0.42)',
        'surface.borderColor': 'rgba(88, 86, 214, 0.15)',
      },
      dark: {
        'colors.accent': '#7d7aff',
        'colors.bgBase': '#1c1c2e',
        'surface.bg': 'rgba(28, 28, 46, 0.52)',
        'surface.borderColor': 'rgba(125, 122, 255, 0.12)',
      },
    },
    rose: {
      label: 'Rose',
      swatch: '#ff375f',
      light: {
        'colors.accent': '#ff375f',
        'colors.bgBase': '#fff5f5',
        'surface.bg': 'rgba(255, 245, 245, 0.42)',
        'surface.borderColor': 'rgba(255, 55, 95, 0.12)',
      },
      dark: {
        'colors.accent': '#ff6482',
        'colors.bgBase': '#2c1c1e',
        'surface.bg': 'rgba(44, 28, 30, 0.52)',
        'surface.borderColor': 'rgba(255, 100, 130, 0.1)',
      },
    },
  },
};
