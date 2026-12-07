import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  frame: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['3'],
    width: '100%',
    maxWidth: 600,
  },
  caption: {
    marginBlock: spacing['1.5'],
    marginInline: 0,
    overflowWrap: 'anywhere',
    fontSize: fontSize.sm,
    color: colors.fgMuted,
  },
  center: {
    justifyContent: 'center',
  },
});
