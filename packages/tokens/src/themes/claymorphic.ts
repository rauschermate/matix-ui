import type { ThemeDefinition } from './types';
import { chartPaletteLight, chartPaletteDark } from './chart-palette';

function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}

export const claymorphicTheme: ThemeDefinition = {
  id: 'claymorphic',
  name: 'Claymorphic',
  description: 'Warm sculpted clay — soft drop shadows, inner highlights, dark inner edges',
  tokens: {
    light: {
      // Surface — warm clay slab with outer drop, inner top highlight, inner bottom edge
      'surface.bg': 'linear-gradient(180deg, #fbf3e9 0%, #efe2d1 100%)',
      'surface.bgSubtle': 'linear-gradient(180deg, #f4e8d8 0%, #e7d6c0 100%)',
      'surface.blur': 'none',
      'surface.borderColor': 'rgba(120, 70, 45, 0.22)',
      'surface.borderWidth': '1.5px',
      'surface.shadow':
        '0 10px 22px rgba(168, 110, 78, 0.32), 0 3px 6px rgba(168, 110, 78, 0.18), inset 0 2px 3px rgba(255, 255, 255, 0.6), inset 0 -3px 4px rgba(120, 70, 45, 0.18)',
      'surface.innerGlow':
        'inset 0 2px 3px rgba(255, 255, 255, 0.6), inset 0 -3px 4px rgba(120, 70, 45, 0.18)',
      // Colors — warm terracotta accent on cream
      'colors.accent': '#c96a4e',
      'colors.accentFg': '#ffffff',
      'colors.accentHover': '#d57a5f',
      'colors.accentActive': '#b35a40',
      'colors.bgBase': '#f5ece1',
      'colors.bgSubtle': '#ebdfd0',
      'colors.fgBase': '#3a2a1f',
      'colors.fgMuted': '#7a5e4d',
      'colors.border': 'rgba(120, 70, 45, 0.18)',
      'colors.overlay': 'rgba(58, 42, 31, 0.4)',
      // Shadows — warm tinted to pair with clay
      'shadows.sm': '0 2px 6px rgba(168, 110, 78, 0.28)',
      'shadows.md': '0 6px 14px rgba(168, 110, 78, 0.32), 0 2px 4px rgba(168, 110, 78, 0.2)',
      'shadows.lg': '0 12px 24px rgba(168, 110, 78, 0.38), 0 4px 8px rgba(168, 110, 78, 0.22)',
      'shadows.xl': '0 20px 36px rgba(168, 110, 78, 0.42), 0 8px 14px rgba(168, 110, 78, 0.24)',
      // Radii — chunky and molded
      'radii.md': '14px',
      'radii.lg': '18px',
      'radii.xl': '22px',
      'radii.2xl': '26px',
      ...chartPaletteLight,
    },
    dark: {
      'surface.bg': 'linear-gradient(180deg, #3d2a20 0%, #261810 100%)',
      'surface.bgSubtle': 'linear-gradient(180deg, #34241b 0%, #1f130c 100%)',
      'surface.blur': 'none',
      'surface.borderColor': 'rgba(255, 220, 190, 0.08)',
      'surface.borderWidth': '1.5px',
      'surface.shadow':
        '0 12px 24px rgba(0, 0, 0, 0.55), 0 3px 6px rgba(0, 0, 0, 0.4), inset 0 2px 3px rgba(255, 200, 160, 0.12), inset 0 -3px 4px rgba(0, 0, 0, 0.5)',
      'surface.innerGlow':
        'inset 0 2px 3px rgba(255, 200, 160, 0.12), inset 0 -3px 4px rgba(0, 0, 0, 0.5)',
      'colors.accent': '#e88564',
      'colors.accentFg': '#1a0e07',
      'colors.accentHover': '#ee9778',
      'colors.accentActive': '#d4724f',
      'colors.bgBase': '#2c1d14',
      'colors.bgSubtle': '#22150e',
      'colors.fgBase': '#f7ead9',
      'colors.fgMuted': '#bda28c',
      'colors.border': 'rgba(255, 220, 190, 0.08)',
      'colors.overlay': 'rgba(0, 0, 0, 0.6)',
      'shadows.sm': '0 2px 6px rgba(0, 0, 0, 0.5)',
      'shadows.md': '0 6px 14px rgba(0, 0, 0, 0.55), 0 2px 4px rgba(0, 0, 0, 0.4)',
      'shadows.lg': '0 12px 24px rgba(0, 0, 0, 0.6), 0 4px 8px rgba(0, 0, 0, 0.45)',
      'shadows.xl': '0 20px 36px rgba(0, 0, 0, 0.65), 0 8px 14px rgba(0, 0, 0, 0.45)',
      'radii.md': '14px',
      'radii.lg': '18px',
      'radii.xl': '22px',
      'radii.2xl': '26px',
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
        'colors.accentHover': (v) => {
          const rgb = hexToRgb(v);
          return `rgba(${rgb}, 0.88)`;
        },
        'colors.accentActive': (v) => {
          const rgb = hexToRgb(v);
          return `rgba(${rgb}, 0.75)`;
        },
      },
    },
    { type: 'color', key: 'bgBase', label: 'Surface color', token: 'colors.bgBase' },
    {
      type: 'slider',
      key: 'highlight',
      label: 'Inner Highlight',
      min: 0,
      max: 1,
      step: 0.05,
      unit: '',
      defaultValue: 0.6,
      tokens: {
        'surface.innerGlow': (v) =>
          `inset 0 2px 3px rgba(255, 255, 255, ${v}), inset 0 -3px 4px rgba(120, 70, 45, 0.18)`,
      },
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      type: 'slider',
      key: 'depth',
      label: 'Inner Depth',
      min: 0,
      max: 0.4,
      step: 0.02,
      unit: '',
      defaultValue: 0.18,
      tokens: {
        'surface.shadow': (v) =>
          `0 10px 22px rgba(168, 110, 78, 0.32), 0 3px 6px rgba(168, 110, 78, 0.18), inset 0 2px 3px rgba(255, 255, 255, 0.6), inset 0 -3px 4px rgba(120, 70, 45, ${v.toFixed(2)})`,
      },
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      type: 'slider',
      key: 'elevation',
      label: 'Drop Shadow',
      min: 0,
      max: 1.5,
      step: 0.1,
      unit: '',
      defaultValue: 1,
      tokens: {
        'shadows.md': (v) =>
          `0 ${Math.round(6 * v)}px ${Math.round(14 * v)}px rgba(168, 110, 78, ${(0.32 * v).toFixed(2)}), 0 ${Math.round(2 * v)}px ${Math.round(4 * v)}px rgba(168, 110, 78, ${(0.2 * v).toFixed(2)})`,
        'shadows.lg': (v) =>
          `0 ${Math.round(12 * v)}px ${Math.round(24 * v)}px rgba(168, 110, 78, ${(0.38 * v).toFixed(2)}), 0 ${Math.round(4 * v)}px ${Math.round(8 * v)}px rgba(168, 110, 78, ${(0.22 * v).toFixed(2)})`,
      },
      format: (v) => (v === 0 ? 'Flat' : v <= 0.5 ? 'Subtle' : v <= 1 ? 'Soft' : 'Bold'),
    },
    {
      type: 'slider',
      key: 'radius',
      label: 'Border Radius',
      min: 6,
      max: 32,
      step: 1,
      unit: 'px',
      defaultValue: 14,
      tokens: {
        'radii.sm': (v) => `${Math.round(v * 0.55)}px`,
        'radii.md': (v) => `${v}px`,
        'radii.lg': (v) => `${Math.round(v * 1.3)}px`,
        'radii.xl': (v) => `${Math.round(v * 1.6)}px`,
        'radii.2xl': (v) => `${Math.round(v * 1.9)}px`,
      },
      format: (v) => `${v}px`,
    },
  ],
  presets: {
    terracotta: {
      label: 'Terracotta',
      swatch: '#c96a4e',
      light: {
        'colors.accent': '#c96a4e',
        'colors.bgBase': '#f5ece1',
      },
      dark: {
        'colors.accent': '#e88564',
        'colors.bgBase': '#2c1d14',
      },
    },
    sage: {
      label: 'Sage',
      swatch: '#7da17e',
      light: {
        'colors.accent': '#7da17e',
        'colors.bgBase': '#ecf0e6',
      },
      dark: {
        'colors.accent': '#9bc09c',
        'colors.bgBase': '#1e2820',
      },
    },
    sand: {
      label: 'Sand',
      swatch: '#c9a96a',
      light: {
        'colors.accent': '#c9a96a',
        'colors.bgBase': '#f4ecdc',
      },
      dark: {
        'colors.accent': '#dfc488',
        'colors.bgBase': '#2c2418',
      },
    },
    plum: {
      label: 'Plum',
      swatch: '#8b5e7e',
      light: {
        'colors.accent': '#8b5e7e',
        'colors.bgBase': '#efe5ec',
      },
      dark: {
        'colors.accent': '#b07ea1',
        'colors.bgBase': '#2a1c26',
      },
    },
  },
};
