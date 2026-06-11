import * as stylex from '@stylexjs/stylex';
import type { Theme } from '@stylexjs/stylex';
import { spacing } from '../spacing.stylex';
import { fontSize } from '../typography.stylex';
import { lineHeight } from '../typography.stylex';

/**
 * Comfortable density theme for @matix/ui.
 *
 * Increases spacing by 25%, bumps body font sizes by ~1px, and relaxes
 * line heights. Ideal for content-focused UIs, marketing pages, and
 * accessibility-sensitive contexts where breathing room aids readability.
 *
 * Usage:
 *   import { densityComfortable } from '@matix/tokens/themes/density-comfortable';
 *
 *   // Apply to a subtree:
 *   <div {...stylex.props(...densityComfortable)}>...</div>
 *
 *   // Or via MatixProvider:
 *   <MatixProvider density="comfortable">{children}</MatixProvider>
 *
 * Note: StyleX createTheme() has strict static analysis — this file must be
 * imported directly, not re-exported through a barrel, for the compiler to
 * resolve correctly.
 */

// Spacing × 1.25
export const densityComfortableSpacing: Theme<typeof spacing> = stylex.createTheme(spacing, {
  '0':    '0px',
  '0.5':  '3px',
  '1':    '5px',
  '1.5':  '8px',
  '2':    '10px',
  '2.5':  '13px',
  '3':    '15px',
  '3.5':  '18px',
  '4':    '20px',
  '5':    '25px',
  '6':    '30px',
  '7':    '35px',
  '8':    '40px',
  '9':    '45px',
  '10':   '50px',
  '12':   '60px',
  '14':   '70px',
  '16':   '80px',
  '20':   '100px',
  '24':   '120px',
});

// Body font sizes +1px; headings unchanged
export const densityComfortableFontSize: Theme<typeof fontSize> = stylex.createTheme(fontSize, {
  xs:    '13px',
  sm:    '14px',
  base:  '15px',
  md:    '16px',
  lg:    '17px',
  xl:    '18px',
  '2xl': '20px',
  '3xl': '24px',
  '4xl': '30px',
  '5xl': '36px',
});

// Relaxed line heights
export const densityComfortableLineHeight: Theme<typeof lineHeight> = stylex.createTheme(lineHeight, {
  tight:   '1.3',
  snug:    '1.425',
  normal:  '1.6',
  relaxed: '1.675',
});

/** Convenience tuple — spread into stylex.props() */
export const densityComfortable: readonly [Theme<typeof spacing>, Theme<typeof fontSize>, Theme<typeof lineHeight>] = [
  densityComfortableSpacing,
  densityComfortableFontSize,
  densityComfortableLineHeight,
];
