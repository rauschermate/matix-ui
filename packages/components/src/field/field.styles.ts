import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { fontSize } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['1.5'],
    width: '100%',
  },

  label: {
    fontSize: fontSize.sm,
    fontWeight: 500,
    lineHeight: '1.25',
    color: colors.fgBase,
  },

  labelRequired: {
    '::after': {
      content: '" *"',
      color: colors.destructive,
    },
  },

  description: {
    fontSize: fontSize.xs,
    lineHeight: '1.5',
    color: colors.fgMuted,
  },

  error: {
    fontSize: fontSize.xs,
    lineHeight: '1.5',
    color: colors.destructive,
    display: 'flex',
    alignItems: 'center',
    gap: spacing['1'],
  },
});
