import type { ThemeDefinition } from './types';
import { iconStrokeControl } from './icon-stroke';
import { chartPaletteLight, chartPaletteDark } from './chart-palette';
import { neutralDeriveMap, primaryDeriveMap } from '../derive';

function scaleShadow(base: string, multiplier: number): string {
  if (multiplier === 0) return 'none';
  return base.replace(
    /rgba\(0,0,0,([\d.]+)\)/g,
    (_m, opacity) => `rgba(0,0,0,${Math.min(1, parseFloat(opacity) * multiplier).toFixed(2)})`,
  );
}

/**
 * Customize model: two color seeds, everything else derived.
 *
 *   Base    (`--mtx-base`)   → the neutral ramp: backgrounds, text, borders,
 *                              surface. The palette's hue carrier — think
 *                              zinc-500.
 *   Primary (`colors.primary`) → interactive states, the on-color, and the
 *                              `--mtx-primary-50…950` scale.
 *
 * Presets pin their hand-designed neutral values on top (a preset is a
 * designed artifact, not a formula); derivation takes over for any token a
 * preset leaves unpinned, and for everything once the user moves a seed.
 */
export const swissTheme: ThemeDefinition = {
  id: 'swiss',
  name: 'Swiss',
  description: 'Swiss minimalism — solid surfaces, hairline borders, restrained neutrals',
  tokens: {
    light: {
      '--mtx-base': '#71717a',
      'colors.primary': '#18181b',
      'colors.onPrimary': '#fafafa',
      'colors.primaryHover': '#3f3f46',
      'colors.primaryActive': '#52525b',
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
      '--mtx-base': '#71717a',
      'colors.primary': '#fafafa',
      'colors.onPrimary': '#09090b',
      'colors.primaryHover': '#e4e4e7',
      'colors.primaryActive': '#d4d4d8',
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
      key: 'base',
      label: 'Base',
      info: 'Becomes fgMuted — every other neutral (backgrounds, text, borders) is derived from it.',
      token: '--mtx-base',
      derive: neutralDeriveMap(),
    },
    {
      type: 'color',
      key: 'primary',
      label: 'Primary',
      info: 'Becomes primary — hover and active states, the on-color and the 50–950 scale are derived from it.',
      token: 'colors.primary',
      derive: primaryDeriveMap(),
    },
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
        'radii.xs': (v) => `${Math.round(v * 0.33)}px`,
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
    iconStrokeControl,
  ],
  // Presets pin seeds + designed neutrals. Interactive states, the on-color
  // and the primary scale are derived from the seeds — the old hand-authored
  // primaryHover/primaryActive/onPrimary pins are gone on purpose.
  //
  // Pinned neutrals must be BASE-hued (zinc/slate/stone), never primary-washed:
  // bgSubtle doubles as the ghost/outline hover state, so a primary-tinted pin
  // (rose-50, orange-50…) leaks the primary into hovers that are contractually
  // neutral. Primary-tinted surfaces are the soft variant's job.
  presets: {
    zinc: {
      label: 'Zinc',
      swatch: '#18181b',
      light: {
        '--mtx-base': '#71717a',
        'colors.primary': '#18181b',
        'colors.bgBase': '#ffffff',
        'colors.bgSubtle': '#f4f4f5',
        'colors.fgBase': '#09090b',
        'colors.fgMuted': '#71717a',
        'colors.border': '#e4e4e7',
      },
      dark: {
        '--mtx-base': '#71717a',
        'colors.primary': '#fafafa',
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
        '--mtx-base': '#64748b',
        'colors.primary': '#2563eb',
        'colors.bgBase': '#ffffff',
        'colors.bgSubtle': '#f8fafc',
        'colors.fgBase': '#0f172a',
        'colors.fgMuted': '#64748b',
        'colors.border': '#e2e8f0',
      },
      dark: {
        '--mtx-base': '#64748b',
        'colors.primary': '#3b82f6',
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
        '--mtx-base': '#4b5563',
        'colors.primary': '#16a34a',
        'colors.bgBase': '#ffffff',
        'colors.fgBase': '#030712',
        'colors.fgMuted': '#4b5563',
        'colors.border': '#d1d5db',
      },
      dark: {
        '--mtx-base': '#4b5563',
        'colors.primary': '#22c55e',
        'colors.bgBase': '#030712',
        'colors.bgSubtle': '#111827',
        'colors.fgBase': '#f9fafb',
        'colors.fgMuted': '#9ca3af',
        'colors.border': '#1f2937',
      },
    },
    orange: {
      label: 'Orange',
      swatch: '#ea580c',
      light: {
        '--mtx-base': '#78716c',
        'colors.primary': '#ea580c',
        'colors.bgBase': '#ffffff',
        'colors.fgBase': '#1c1917',
        'colors.fgMuted': '#78716c',
        'colors.border': '#e7e5e4',
      },
      dark: {
        '--mtx-base': '#78716c',
        'colors.primary': '#f97316',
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
        '--mtx-base': '#737373',
        'colors.primary': '#e11d48',
        'colors.bgBase': '#ffffff',
        'colors.fgBase': '#171717',
        'colors.fgMuted': '#737373',
        'colors.border': '#e5e5e5',
      },
      dark: {
        '--mtx-base': '#737373',
        'colors.primary': '#fb7185',
        'colors.bgBase': '#171717',
        'colors.bgSubtle': '#262626',
        'colors.fgBase': '#fafafa',
        'colors.fgMuted': '#a3a3a3',
        'colors.border': '#404040',
      },
    },
  },
};
