import * as stylex from '@stylexjs/stylex';
import type { Theme } from '@stylexjs/stylex';
import { spacing } from '../spacing.stylex';
import { fontSize } from '../typography.stylex';
import { lineHeight } from '../typography.stylex';

/**
 * Compact density theme for @matix/ui.
 *
 * Reduces spacing by 25%, tightens body font sizes by ~1px, and compresses
 * line heights. Ideal for data-dense UIs like dashboards, admin panels,
 * and developer tools.
 *
 * Usage:
 *   import { densityCompact } from '@matix/tokens/themes/density-compact';
 *
 *   // Apply to a subtree:
 *   <div {...stylex.props(...densityCompact)}>...</div>
 *
 *   // Or via MatixProvider:
 *   <MatixProvider density="compact">{children}</MatixProvider>
 *
 * Note: StyleX createTheme() has strict static analysis — this file must be
 * imported directly, not re-exported through a barrel, for the compiler to
 * resolve correctly.
 */

// Spacing × 0.75
export const densityCompactSpacing: Theme<typeof spacing> = stylex.createTheme(spacing, {
  '0':    '0px',
  '0.5':  '1px',
  '1':    '3px',
  '1.5':  '4px',
  '2':    '6px',
  '2.5':  '7px',
  '3':    '9px',
  '3.5':  '10px',
  '4':    '12px',
  '5':    '15px',
  '6':    '18px',
  '7':    '21px',
  '8':    '24px',
  '9':    '27px',
  '10':   '30px',
  '12':   '36px',
  '14':   '42px',
  '16':   '48px',
  '20':   '60px',
  '24':   '72px',
});

// Body font sizes -1px; headings unchanged
export const densityCompactFontSize: Theme<typeof fontSize> = stylex.createTheme(fontSize, {
  xs:    '11px',
  sm:    '12px',
  base:  '13px',
  md:    '14px',
  lg:    '15px',
  xl:    '18px',
  '2xl': '20px',
  '3xl': '24px',
  '4xl': '30px',
  '5xl': '36px',
});

// Tighter line heights
export const densityCompactLineHeight: Theme<typeof lineHeight> = stylex.createTheme(lineHeight, {
  tight:   '1.2',
  snug:    '1.325',
  normal:  '1.4',
  relaxed: '1.575',
});

/** Convenience tuple — spread into stylex.props() */
export const densityCompact: readonly [Theme<typeof spacing>, Theme<typeof fontSize>, Theme<typeof lineHeight>] = [
  densityCompactSpacing,
  densityCompactFontSize,
  densityCompactLineHeight,
];
