import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: {
      default: '1fr',
      '@media (min-width: 640px)': '1fr 1fr',
    },
    gap: spacing['4'],
    width: '100%',
  },
  controls: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['3'],
  },
});
