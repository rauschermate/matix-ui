import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontWeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  // The title track holds the name and the model badge. Only the name
  // shimmers: the shimmer clears the text fill, and the badge text must stay.
  title: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing['2'],
    rowGap: spacing['0.5'],
  },

  name: {
    fontWeight: fontWeight.medium,
  },

  instructions: {
    color: colors.fgMuted,
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },

  tools: {
    gap: spacing['1.5'],
  },
});
