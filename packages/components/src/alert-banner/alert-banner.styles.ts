import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: spacing['3'],
    paddingBlock: spacing['3'],
    paddingInline: spacing['4'],
    borderRadius: radii.lg,
    borderWidth: '1px',
    borderStyle: 'solid',
    width: '100%',
    boxSizing: 'border-box',
  },

  info: {
    backgroundColor: colors.infoBg,
    borderColor: colors.info,
    color: colors.fgBase,
  },

  warning: {
    backgroundColor: colors.warningBg,
    borderColor: colors.warning,
    color: colors.fgBase,
  },

  error: {
    backgroundColor: colors.destructiveBg,
    borderColor: colors.destructive,
    color: colors.fgBase,
  },

  success: {
    backgroundColor: colors.successBg,
    borderColor: colors.success,
    color: colors.fgBase,
  },

  iconWrapper: {
    flexShrink: 0,
    width: '18px',
    height: '18px',
    marginBlockStart: '1px',
  },

  iconInfo: { color: colors.info },
  iconWarning: { color: colors.warning },
  iconError: { color: colors.destructive },
  iconSuccess: { color: colors.success },

  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    minWidth: 0,
  },

  title: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.snug,
    color: colors.fgBase,
  },

  description: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgSubtle,
  },
});
