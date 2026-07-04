import type { ThemeDefinition } from './types';
import { chartPaletteLight, chartPaletteDark } from './chart-palette';

function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}

export const neumorphTheme: ThemeDefinition = {
  id: 'neumorph',
  name: 'Neumorph',
  description: 'Modern skeuomorphism — gradient fills, inner highlights, soft outer shadows',
  tokens: {
    light: {
      // Surface — gradient fill, dual inset highlight + bottom shadow, soft drop shadow
      'surface.bg': 'linear-gradient(180deg, #f2f4f9 0%, #dfe3ed 100%)',
      'surface.bgSubtle': 'linear-gradient(180deg, #e8ebf2 0%, #d6dae4 100%)',
      'surface.blur': 'none',
      'surface.borderColor': 'rgba(163, 177, 198, 0.28)',
      'surface.borderWidth': '1px',
      'surface.shadow':
        '0 8px 16px rgba(163, 177, 198, 0.45), 0 2px 4px rgba(163, 177, 198, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.85), inset 0 -1px 0 rgba(163, 177, 198, 0.3)',
      'surface.innerGlow':
        'inset 0 1px 0 rgba(255, 255, 255, 0.85), inset 0 -1px 0 rgba(163, 177, 198, 0.3)',
      // Colors — soft cool neutrals
      'colors.accent': '#5a67d8',
      'colors.accentFg': '#ffffff',
      'colors.accentHover': '#4c56c0',
      'colors.accentActive': '#3f47a6',
      'colors.bgBase': '#e6e9f0',
      'colors.bgSubtle': '#dee1ea',
      'colors.fgBase': '#2d3142',
      'colors.fgMuted': '#6c7293',
      'colors.border': '#c9ccd4',
      'colors.overlay': 'rgba(45, 49, 66, 0.35)',
      // Shadows — soft and diffuse to pair with raised surfaces
      'shadows.sm': '0 2px 6px rgba(163, 177, 198, 0.35)',
      'shadows.md': '0 6px 16px rgba(163, 177, 198, 0.4), 0 2px 4px rgba(163, 177, 198, 0.25)',
      'shadows.lg': '0 12px 28px rgba(163, 177, 198, 0.45), 0 4px 8px rgba(163, 177, 198, 0.3)',
      'shadows.xl': '0 20px 40px rgba(163, 177, 198, 0.5), 0 8px 16px rgba(163, 177, 198, 0.3)',
      // Radii — generously rounded for a molded feel
      'radii.md': '12px',
      'radii.lg': '16px',
      'radii.xl': '20px',
      'radii.2xl': '24px',
      ...chartPaletteLight,
    },
    dark: {
      'surface.bg': 'linear-gradient(180deg, #363a4a 0%, #23263c 100%)',
      'surface.bgSubtle': 'linear-gradient(180deg, #2e3142 0%, #1d2033 100%)',
      'surface.blur': 'none',
      'surface.borderColor': 'rgba(255, 255, 255, 0.06)',
      'surface.borderWidth': '1px',
      'surface.shadow':
        '0 10px 20px rgba(0, 0, 0, 0.55), 0 3px 6px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08), inset 0 -1px 0 rgba(0, 0, 0, 0.5)',
      'surface.innerGlow':
        'inset 0 1px 0 rgba(255, 255, 255, 0.08), inset 0 -1px 0 rgba(0, 0, 0, 0.5)',
      'colors.accent': '#818cf8',
      'colors.accentFg': '#1a1c24',
      'colors.accentHover': '#a5aef9',
      'colors.accentActive': '#c7cbfb',
      'colors.bgBase': '#272a3c',
      'colors.bgSubtle': '#1f2234',
      'colors.fgBase': '#eef0f7',
      'colors.fgMuted': '#9ca3b8',
      'colors.border': '#3c4054',
      'colors.overlay': 'rgba(0, 0, 0, 0.55)',
      'shadows.sm': '0 2px 6px rgba(0, 0, 0, 0.5)',
      'shadows.md': '0 6px 16px rgba(0, 0, 0, 0.55), 0 2px 4px rgba(0, 0, 0, 0.4)',
      'shadows.lg': '0 12px 28px rgba(0, 0, 0, 0.6), 0 4px 8px rgba(0, 0, 0, 0.45)',
      'shadows.xl': '0 20px 40px rgba(0, 0, 0, 0.65), 0 8px 16px rgba(0, 0, 0, 0.45)',
      'radii.md': '12px',
      'radii.lg': '16px',
      'radii.xl': '20px',
      'radii.2xl': '24px',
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
      key: 'gradient',
      label: 'Gradient Contrast',
      min: 0,
      max: 100,
      step: 5,
      unit: '%',
      defaultValue: 45,
      tokens: {
        'surface.bg': (v) => {
          const depth = v / 100;
          const top = Math.round(242 + (255 - 242) * (1 - depth));
          const bot = Math.round(223 - (223 - 200) * depth);
          return `linear-gradient(180deg, rgb(${top}, ${top + 2}, ${top + 7}) 0%, rgb(${bot}, ${bot + 3}, ${bot + 13}) 100%)`;
        },
      },
      format: (v) => `${v}%`,
    },
    {
      type: 'slider',
      key: 'highlight',
      label: 'Inner Highlight',
      min: 0,
      max: 1,
      step: 0.05,
      unit: '',
      defaultValue: 0.85,
      tokens: {
        'surface.innerGlow': (v) =>
          `inset 0 1px 0 rgba(255, 255, 255, ${v}), inset 0 -1px 0 rgba(163, 177, 198, 0.3)`,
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
        'surface.shadow': (v) =>
          `0 ${Math.round(8 * v)}px ${Math.round(16 * v)}px rgba(163, 177, 198, ${(0.45 * v).toFixed(2)}), 0 ${Math.round(2 * v)}px ${Math.round(4 * v)}px rgba(163, 177, 198, ${(0.25 * v).toFixed(2)}), inset 0 1px 0 rgba(255, 255, 255, 0.85), inset 0 -1px 0 rgba(163, 177, 198, 0.3)`,
        'shadows.md': (v) =>
          `0 ${Math.round(6 * v)}px ${Math.round(16 * v)}px rgba(163, 177, 198, ${(0.4 * v).toFixed(2)}), 0 ${Math.round(2 * v)}px ${Math.round(4 * v)}px rgba(163, 177, 198, ${(0.25 * v).toFixed(2)})`,
        'shadows.lg': (v) =>
          `0 ${Math.round(12 * v)}px ${Math.round(28 * v)}px rgba(163, 177, 198, ${(0.45 * v).toFixed(2)}), 0 ${Math.round(4 * v)}px ${Math.round(8 * v)}px rgba(163, 177, 198, ${(0.3 * v).toFixed(2)})`,
      },
      format: (v) => (v === 0 ? 'Flat' : v <= 0.5 ? 'Subtle' : v <= 1 ? 'Soft' : 'Bold'),
    },
    {
      type: 'slider',
      key: 'radius',
      label: 'Border Radius',
      min: 4,
      max: 28,
      step: 1,
      unit: 'px',
      defaultValue: 12,
      tokens: {
        'radii.sm': (v) => `${Math.round(v * 0.5)}px`,
        'radii.md': (v) => `${v}px`,
        'radii.lg': (v) => `${Math.round(v * 1.3)}px`,
        'radii.xl': (v) => `${Math.round(v * 1.65)}px`,
        'radii.2xl': (v) => `${Math.round(v * 2)}px`,
      },
      format: (v) => `${v}px`,
    },
  ],
  presets: {
    dove: {
      label: 'Dove',
      swatch: '#5a67d8',
      light: {
        'colors.accent': '#5a67d8',
        'colors.bgBase': '#e6e9f0',
        'surface.bg': 'linear-gradient(180deg, #f2f4f9 0%, #dfe3ed 100%)',
      },
      dark: {
        'colors.accent': '#818cf8',
        'colors.bgBase': '#272a3c',
        'surface.bg': 'linear-gradient(180deg, #363a4a 0%, #23263c 100%)',
      },
    },
    pebble: {
      label: 'Pebble',
      swatch: '#a78968',
      light: {
        'colors.accent': '#a78968',
        'colors.bgBase': '#ece4d6',
        'surface.bg': 'linear-gradient(180deg, #f5efe2 0%, #e3d8c4 100%)',
      },
      dark: {
        'colors.accent': '#c4a98a',
        'colors.bgBase': '#2e2920',
        'surface.bg': 'linear-gradient(180deg, #3d372c 0%, #221e16 100%)',
      },
    },
    mint: {
      label: 'Mint',
      swatch: '#4fb39b',
      light: {
        'colors.accent': '#4fb39b',
        'colors.bgBase': '#dfeee9',
        'surface.bg': 'linear-gradient(180deg, #ecf6f2 0%, #d0e3dc 100%)',
      },
      dark: {
        'colors.accent': '#6dd5ba',
        'colors.bgBase': '#1f2e2a',
        'surface.bg': 'linear-gradient(180deg, #2b3a35 0%, #18251f 100%)',
      },
    },
  },
};
