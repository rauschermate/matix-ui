import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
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
      default: `var(${hooks.fieldBg}, ${String(colors.bgBase)})`,
      ':hover': colors.bgSubtle,
    },
    backdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    WebkitBackdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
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
});
