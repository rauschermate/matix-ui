import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing['2'],
    fontFamily: 'inherit',
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.none,
    borderRadius: radii.md,
    cursor: 'pointer',
    userSelect: 'none',
    outline: 'none',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'transparent',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    color: colors.fgSubtle,
    WebkitTapHighlightColor: 'transparent',
  },

  // ── Sizes ──
  sm: { paddingBlock: spacing['1.5'], paddingInline: spacing['2.5'], fontSize: fontSize.sm },
  md: { paddingBlock: spacing['2'],   paddingInline: spacing['3'],   fontSize: fontSize.base },
  lg: { paddingBlock: spacing['2.5'], paddingInline: spacing['3.5'], fontSize: fontSize.md },

  // ── States ──
  pressed: {
    backgroundColor: colors.bgMuted,
    color: colors.fgBase,
    borderColor: colors.border,
  },
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
  focusVisible: {
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },
});
