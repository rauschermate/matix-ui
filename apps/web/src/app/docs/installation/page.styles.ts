import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing['4'],
  },
  firstSection: {
    marginTop: 0,
  },
  snippet: {
    position: 'relative',
  },
  // Leaves a 32px IconButton plus breathing room clear of the prompt text.
  prompt: {
    paddingInlineEnd: spacing['14'],
  },
});
