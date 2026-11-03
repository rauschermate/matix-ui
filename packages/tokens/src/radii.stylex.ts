import * as stylex from '@stylexjs/stylex';
import type { VarGroup } from '@stylexjs/stylex';

/**
 * Matix UI border-radius tokens.
 *
 * Scale philosophy: modern, slightly rounded — not bubbly.
 * Components like Badge and Button use `sm`/`md`.
 * Cards use `lg`. Dialogs use `xl`.
 * Avatars and Pills use `full`.
 *
 * xs (2px): Barely rounded — small tags, inline marks, tiny controls
 * sm (4px): Tight — checkboxes, badges, code inline
 * md (6px): Default — buttons, inputs, selects
 * lg (8px): Comfortable — cards, panels, dropdowns
 * xl (12px): Airy — dialogs, drawers, large surfaces
 * 2xl (16px): Expressive — marketing cards, feature callouts
 * full (9999px): Circular — avatars, pills, toggle switches
 */
export const radii: VarGroup<{
  none: string;
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
  full: string;
}> = stylex.defineVars({
  none: '0px',
  xs: '2px',
  sm: '4px',
  md: '6px',
  lg: '8px',
  xl: '12px',
  '2xl': '16px',
  full: '9999px',
});
