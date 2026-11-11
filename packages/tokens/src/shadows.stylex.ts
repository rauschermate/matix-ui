import * as stylex from '@stylexjs/stylex';
import type { VarGroup } from '@stylexjs/stylex';

const DARK = '@media (prefers-color-scheme: dark)';

/**
 * Matix UI shadow tokens.
 *
 * Light mode: low-opacity black on white — translucent layers stack naturally.
 * Dark mode: higher opacity (2–3×) since zinc-950 absorbs less light.
 *   We also add a subtle inset highlight in dark to create depth without halos.
 *
 * ring: used exclusively for focus-visible rings on interactive elements.
 *   Not a shadow — a 2px solid outline simulation via box-shadow.
 *   Keeps focus style out of the shadow scale conceptually but co-located for convenience.
 */
export const shadows: VarGroup<{
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  ring: string;
  ringDestructive: string;
}> = stylex.defineVars({
  // xs — card hover, input resting state
  xs: {
    default: '0 1px 2px 0 rgba(0,0,0,0.06)',
    [DARK]: '0 1px 2px 0 rgba(0,0,0,0.40)',
  },

  // sm — default card elevation, dropdown trigger
  // A dark shadow vanishes on a near-black page, so dark adds a faint ring as
  // the edge. It blends to about the dark border colour.
  sm: {
    default: '0 1px 3px 0 rgba(0,0,0,0.10), 0 1px 2px -1px rgba(0,0,0,0.06)',
    [DARK]:
      '0 0 0 1px rgba(255,255,255,0.10), 0 1px 3px 0 rgba(0,0,0,0.55), 0 1px 2px -1px rgba(0,0,0,0.40)',
  },

  // md — popover, context menu, floating panel
  // Two-layer approach: distant diffuse + near sharp, for realistic depth
  md: {
    default: '0 4px 6px -1px rgba(0,0,0,0.08), 0 2px 4px -2px rgba(0,0,0,0.06)',
    [DARK]:
      '0 4px 6px -1px rgba(0,0,0,0.55), 0 2px 4px -2px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.04)',
  },

  // lg — dialog, drawer, command palette
  lg: {
    default: '0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.05)',
    [DARK]:
      '0 10px 15px -3px rgba(0,0,0,0.60), 0 4px 6px -4px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.05)',
  },

  // xl — full-screen modal, premium overlays
  xl: {
    default: '0 20px 25px -5px rgba(0,0,0,0.08), 0 8px 10px -6px rgba(0,0,0,0.04)',
    [DARK]:
      '0 20px 25px -5px rgba(0,0,0,0.65), 0 8px 10px -6px rgba(0,0,0,0.50), inset 0 1px 0 rgba(255,255,255,0.06)',
  },

  // ring — focus-visible ring for interactive elements
  // 2px outline + 2px offset. Never use for visual decoration.
  // Light: near-black ring on white bg. Dark: near-white ring on zinc-950.
  ring: {
    default: '0 0 0 2px #ffffff, 0 0 0 4px #18181b',
    [DARK]: '0 0 0 2px #09090b, 0 0 0 4px #fafafa',
  },

  // ringDestructive — focus ring on destructive actions
  ringDestructive: {
    default: '0 0 0 2px #ffffff, 0 0 0 4px #c41c1c',
    [DARK]: '0 0 0 2px #09090b, 0 0 0 4px #f87171',
  },
});
