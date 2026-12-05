import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  stack: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing['6'],
  },
  slider: {
    width: '240px',
  },
});
