import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['2'],
    minInlineSize: 0,
    width: '100%',
    margin: 0,
    padding: 0,
    borderWidth: 0,
  },

  legend: {
    overflowWrap: 'anywhere',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.tight,
    color: colors.fgBase,
  },

  legendRequired: {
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
    margin: 0,
    overflowWrap: 'anywhere',
    fontSize: fontSize.xs,
    lineHeight: lineHeight.normal,
    color: colors.destructive,
  },
});
