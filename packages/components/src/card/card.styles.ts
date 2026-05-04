import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';
import { surface } from '@matix/tokens/surface.stylex';

export const styles = stylex.create({
  root: {
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.xl,
    boxShadow: surface.shadow,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },

  // Variants
  elevated: {
    boxShadow: shadows.sm,
    borderWidth: '0',
  },

  ghost: {
    borderWidth: '0',
    backgroundColor: 'transparent',
  },

  // Padding variants
  padded: {
    // Applied to sub-sections — root has no padding for flexibility
  },

  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['1'],
    paddingBlock: spacing['5'],
    paddingInline: spacing['6'],
  },

  headerDivider: {
    borderBlockEndWidth: '1px',
    borderBlockEndStyle: 'solid',
    borderBlockEndColor: colors.border,
  },

  body: {
    flex: 1,
    paddingBlock: spacing['5'],
    paddingInline: spacing['6'],
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    color: colors.fgSubtle,
  },

  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing['2'],
    paddingBlock: spacing['4'],
    paddingInline: spacing['6'],
  },

  footerDivider: {
    borderBlockStartWidth: '1px',
    borderBlockStartStyle: 'solid',
    borderBlockStartColor: colors.border,
  },

  title: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.tight,
    color: colors.fgBase,
  },

  description: {
    fontSize: fontSize.sm,
    color: colors.fgMuted,
    lineHeight: lineHeight.normal,
  },
});
