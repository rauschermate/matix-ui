import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  demo: {
    maxWidth: '400px',
    marginBlock: spacing['4'],
  },
  examples: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing['4'],
  },
});
