import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing['2'],
    fontFamily: 'inherit',
    fontWeight: 500,
    lineHeight: 1,
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: radii.md,
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    outline: 'none',
    WebkitTapHighlightColor: 'transparent',
  },

  // ── Variants ──
  solid: {
    backgroundColor: {
      default: colors.accent,
      ':hover': colors.accentHover,
      ':active': colors.accentActive,
    },
    color: colors.accentFg,
  },
  outline: {
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    color: colors.fgBase,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
  },
  ghost: {
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    color: colors.fgBase,
  },
  soft: {
    backgroundColor: {
      default: colors.bgSubtle,
      ':hover': colors.bgMuted,
      ':active': colors.bgSubtle,
    },
    color: colors.fgSubtle,
  },
  link: {
    backgroundColor: 'transparent',
    color: colors.accent,
    paddingBlock: '0px',
    paddingInline: '0px',
    borderRadius: '0px',
    textDecoration: {
      default: 'none',
      ':hover': 'underline',
    },
  },

  // ── Sizes ──
  xs: { paddingBlock: spacing['1'],   paddingInline: spacing['2'],   fontSize: fontSize.xs,   borderRadius: radii.sm },
  sm: { paddingBlock: spacing['1.5'], paddingInline: spacing['3'],   fontSize: fontSize.sm,   borderRadius: radii.sm },
  md: { paddingBlock: spacing['2'],   paddingInline: spacing['4'],   fontSize: fontSize.base, borderRadius: radii.md },
  lg: { paddingBlock: spacing['2.5'], paddingInline: spacing['5'],   fontSize: fontSize.md,   borderRadius: radii.lg },

  // ── States ──
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
  focusVisible: {
    boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
  },
});
