import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

// `:dir(rtl)` does not survive consumer CSS tooling. See Breadcrumb.
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';

export const styles = stylex.create({
  calendarBare: {
    borderWidth: 0,
    padding: 0,
  },

  trigger: {
    fontFamily: 'inherit',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing['2'],
    width: '100%',
    minWidth: '260px',
    boxSizing: 'border-box',
    paddingBlock: 0,
    fontWeight: fontWeight.normal,
    lineHeight: lineHeight.none,
    color: colors.fgBase,
    backgroundColor: {
      default: colors.bgBase,
      ':hover': colors.bgSubtle,
    },
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.md,
    cursor: 'pointer',
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    textAlign: 'start',
    transitionProperty: 'background-color, border-color, box-shadow',
    transitionDuration: '100ms',
    transitionTimingFunction: 'ease',
    ':focus-visible': {
      borderColor: colors.borderFocus,
      boxShadow: `0 0 0 2px ${String(colors.borderFocus)}`,
    },
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },

  // The same height, padding, and font size as an Input of the same size.
  sm: {
    height: `calc(${String(fontSize.sm)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1.5'])} + 2px)`,
    paddingInline: spacing['2.5'],
    fontSize: fontSize.sm,
  },
  md: {
    height: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2px)`,
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
  },
  lg: {
    height: `calc(${String(fontSize.md)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2.5'])} + 2px)`,
    paddingInline: spacing['4'],
    fontSize: fontSize.md,
  },

  placeholder: {
    color: colors.fgMuted,
  },

  icon: {
    display: 'inline-flex',
    fontSize: '14px',
    color: colors.fgMuted,
    flexShrink: 0,
  },

  rangeCalendar: {
    display: 'inline-flex',
    flexDirection: 'column',
    gap: spacing['3'],
    padding: spacing['3'],
    backgroundColor: colors.bgBase,
    borderRadius: radii.lg,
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
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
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
    rowGap: '2px',
  },

  row: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 32px)',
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
    position: 'relative',
    borderRadius: radii.md,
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

  cellInRange: {
    backgroundColor: colors.bgSubtle,
    borderRadius: 0,
  },

  cellRangeStart: {
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    borderStartStartRadius: radii.md,
    borderEndStartRadius: radii.md,
    borderStartEndRadius: 0,
    borderEndEndRadius: 0,
  },

  cellRangeEnd: {
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    borderStartEndRadius: radii.md,
    borderEndEndRadius: radii.md,
    borderStartStartRadius: 0,
    borderEndStartRadius: 0,
  },

  cellRangeSingle: {
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    borderRadius: radii.md,
  },

  cellDisabled: {
    color: colors.fgMuted,
    opacity: 0.3,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
});
