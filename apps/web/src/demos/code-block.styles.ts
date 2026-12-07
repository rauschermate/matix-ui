import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  block: { width: '100%', maxWidth: 600 },
  stack: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['4'],
    width: '100%',
    maxWidth: 600,
  },
});
