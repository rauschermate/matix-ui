import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matix/tokens/spacing.stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['4'],
    width: '100%',
  },
});
