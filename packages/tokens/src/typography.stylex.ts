import * as stylex from '@stylexjs/stylex';
import type { VarGroup } from '@stylexjs/stylex';

/**
 * Matix UI typography tokens.
 *
 * Font size scale: base is 14px (dense UI component library default — not a content site).
 * Components need to feel compact without being illegible.
 *
 *   xs   (12px): Labels, captions, badges, timestamps
 *   sm   (13px): Helper text, subtle metadata
 *   base (14px): Default body / component text
 *   md   (15px): Slightly emphasized body (rare — prefer weight over size)
 *   lg   (16px): Section headings inside components
 *   xl   (18px): Dialog titles, card headings
 *   2xl  (20px): Page section headings
 *   3xl  (24px): Primary headings
 *   4xl  (30px): Hero headings
 *   5xl  (36px): Display / marketing
 *
 * Line heights pair with font sizes:
 *   tight   (1.25): Headings — tight leading emphasizes weight
 *   snug    (1.375): Subheadings, UI labels with more than one line
 *   normal  (1.5): Body text — comfortable reading rhythm
 *   relaxed (1.625): Long-form text, documentation
 *
 * Letter spacing:
 *   tight:  -0.025em — large headings (reduce visual weight at large sizes)
 *   normal:  0em     — body text
 *   wide:    0.025em — all-caps labels, badges, small metadata
 */
export const fontSize: VarGroup<{
  xs: string;
  sm: string;
  base: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
  '3xl': string;
  '4xl': string;
  '5xl': string;
}> = stylex.defineVars({
  xs: '12px',
  sm: '13px',
  base: '14px',
  md: '15px',
  lg: '16px',
  xl: '18px',
  '2xl': '20px',
  '3xl': '24px',
  '4xl': '30px',
  '5xl': '36px',
});

export const fontWeight: VarGroup<{
  normal: string;
  medium: string;
  semibold: string;
  bold: string;
}> = stylex.defineVars({
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
});

export const lineHeight: VarGroup<{
  none: string;
  tight: string;
  snug: string;
  normal: string;
  relaxed: string;
}> = stylex.defineVars({
  none: '1',
  tight: '1.25',
  snug: '1.375',
  normal: '1.5',
  relaxed: '1.625',
});

export const letterSpacing: VarGroup<{ tight: string; normal: string; wide: string }> =
  stylex.defineVars({
    tight: '-0.025em',
    normal: '0em',
    wide: '0.025em',
  });

/**
 * Font family stacks.
 * sans: System UI stack — zero font download, matches OS native feel.
 * mono: Prefers SF Mono / Fira Code for coding aesthetics.
 */
export const fontFamily: VarGroup<{ sans: string; mono: string }> = stylex.defineVars({
  sans: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  mono: '"SF Mono", "Fira Code", "Cascadia Code", "Roboto Mono", ui-monospace, monospace',
});
