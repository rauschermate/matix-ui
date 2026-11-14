import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight } from '@matix/tokens/typography.stylex';

// `:dir(rtl)` does not survive consumer CSS tooling. See Breadcrumb.
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';

export const styles = stylex.create({
  root: {
    display: 'inline-flex',
    flexDirection: 'column',
    gap: spacing['3'],
    padding: spacing['3'],
    backgroundColor: colors.bgBase,
    borderRadius: radii.lg,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    color: colors.fgBase,
    fontSize: fontSize.sm,
    userSelect: 'none',
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing['2'],
    paddingInline: spacing['1'],
  },

  title: {
    fontWeight: fontWeight.semibold,
    fontSize: fontSize.sm,
    color: colors.fgBase,
  },

  navButton: {
    padding: 0,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    borderRadius: radii.md,
    borderWidth: 0,
    borderStyle: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    color: colors.fgMuted,
    cursor: 'pointer',
    // Forced colors drops the box-shadow ring and paints the transparent outline instead.
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    transitionProperty: 'background-color, color',
    transitionDuration: '100ms',
    transitionTimingFunction: 'ease',
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.borderFocus)}`,
    },
    ':disabled': {
      opacity: 0.4,
      cursor: 'not-allowed',
    },
  },

  navIcon: {
    display: 'block',
    width: '14px',
    height: '14px',
    transform: { default: 'none', [RTL]: 'scaleX(-1)' },
  },

  grid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },

  row: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '2px',
  },

  weekday: {
    width: '32px',
    height: '28px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    color: colors.fgMuted,
  },

  cell: {
    fontFamily: 'inherit',
    width: '32px',
    height: '32px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    borderWidth: 0,
    borderStyle: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    color: colors.fgBase,
    fontSize: fontSize.sm,
    cursor: 'pointer',
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    padding: '0px',
    transitionProperty: 'background-color, color',
    transitionDuration: '100ms',
    transitionTimingFunction: 'ease',
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.borderFocus)}`,
    },
  },

  cellOutside: {
    color: colors.fgMuted,
    opacity: 0.4,
  },

  cellToday: {
    fontWeight: fontWeight.semibold,
    color: colors.primary,
  },

  // Opts out of the forced-colors backplate, which hides HighlightText. See Button.
  cellSelected: {
    forcedColorAdjust: 'none',
    backgroundColor: {
      default: colors.primary,
      ':hover': colors.primaryHover,
    },
    color: colors.onPrimary,
  },

  cellDisabled: {
    color: colors.fgMuted,
    opacity: 0.3,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
});
