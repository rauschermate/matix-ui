import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['1.5'],
    width: '100%',
  },

  label: {
    overflowWrap: 'anywhere',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.tight,
    color: colors.fgBase,
  },

  labelRequired: {
    '::after': {
      content: '" *"',
      color: colors.destructive,
    },
  },

  description: {
    margin: 0,
    overflowWrap: 'anywhere',
    fontSize: fontSize.xs,
    lineHeight: lineHeight.normal,
    color: colors.fgMuted,
  },

  error: {
    overflowWrap: 'anywhere',
    fontSize: fontSize.xs,
    lineHeight: lineHeight.normal,
    color: colors.destructive,
    display: 'flex',
    alignItems: 'center',
    gap: spacing['1'],
  },
});
