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
    fontFamily: 'inherit',
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.none,
    whiteSpace: 'nowrap',
    borderRadius: radii.full,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'transparent',
  },

  // ── Variants ──
  solid: {
    backgroundColor: colors.accent,
    color: colors.accentFg,
    borderColor: colors.accent,
  },
  outline: {
    backgroundColor: 'transparent',
    color: colors.fgBase,
    borderColor: colors.border,
  },
  soft: {
    backgroundColor: colors.bgSubtle,
    color: colors.fgSubtle,
    borderColor: colors.bgSubtle,
  },
  success: {
    backgroundColor: colors.successBg,
    color: colors.success,
    borderColor: colors.successBg,
  },
  info: {
    backgroundColor: colors.infoBg,
    color: colors.info,
    borderColor: colors.infoBg,
  },
  destructive: {
    backgroundColor: colors.destructiveBg,
    color: colors.destructive,
    borderColor: colors.destructiveBg,
  },

  // ── Sizes ──
  sm: {
    paddingBlock: spacing['0.5'],
    paddingInline: spacing['2'],
    fontSize: fontSize.xs,
    gap: spacing['1'],
  },
  md: {
    paddingBlock: spacing['1'],
    paddingInline: spacing['2.5'],
    fontSize: fontSize.xs,
    gap: spacing['1'],
  },
  lg: {
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['3'],
    fontSize: fontSize.sm,
    gap: spacing['1.5'],
  },
});
