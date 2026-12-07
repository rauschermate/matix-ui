import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize } from '@matixui/tokens/typography.stylex';

export const demo = stylex.create({
  added: { color: colors.success },
  removed: { color: colors.destructive },

  panel: {
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['1'],
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
  },

  split: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'minmax(0, 1fr)',
      '@media (min-width: 640px)': 'minmax(180px, 220px) minmax(0, 1fr)',
    },
    gap: spacing['3'],
    alignItems: 'start',
    width: '100%',
  },

  status: {
    fontSize: fontSize.sm,
    color: colors.fgMuted,
  },
});
