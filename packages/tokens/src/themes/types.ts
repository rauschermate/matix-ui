/**
 * Theme definition format for matix/ui prebuilt themes.
 *
 * Each theme describes:
 *   1. Token overrides (CSS variable values for light and dark mode)
 *   2. Customize page controls (sliders, pickers, toggles)
 *   3. Preset variants within the theme (e.g., color tints)
 */

export interface ThemeDefinition {
  /** Unique identifier (used in URLs and config) */
  id: string;
  /** Display name */
  name: string;
  /** Short description shown in theme picker */
  description: string;
  /** Token values — maps semantic token keys to CSS values */
  tokens: {
    light: Record<string, string>;
    dark: Record<string, string>;
  };
  /** Controls rendered in the customize panel */
  controls: ThemeControl[];
  /** Named preset variants within this theme */
  presets?: Record<string, ThemePreset>;
}

export interface ThemePreset {
  label: string;
  swatch: string;
  light: Record<string, string>;
  dark: Record<string, string>;
}

export type ThemeControl =
  | ThemeColorControl
  | ThemeSliderControl
  | ThemeSelectControl
  | ThemeToggleControl;

export interface ThemeColorControl {
  type: 'color';
  key: string;
  label: string;
  /** Semantic token key this control maps to */
  token: string;
  /** Additional tokens to auto-derive (e.g., hover/active from accent) */
  derive?: Record<string, (value: string) => string>;
}

export interface ThemeSliderControl {
  type: 'slider';
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  defaultValue: number;
  /** Maps token keys to value transform functions */
  tokens: Record<string, (value: number) => string>;
  /** Display formatter for the current value label */
  format?: (value: number) => string;
}

export interface ThemeSelectControl {
  type: 'select';
  key: string;
  label: string;
  options: { label: string; value: string }[];
  token: string;
  defaultValue: string;
}

export interface ThemeToggleControl {
  type: 'toggle';
  key: string;
  label: string;
  defaultValue: boolean;
  tokens: Record<string, { on: string; off: string }>;
}
