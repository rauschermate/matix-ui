import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matix/tokens/spacing.stylex';

export const styles = stylex.create({
  demo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing['4'],
    maxWidth: '360px',
    marginBlock: spacing['4'],
  },
});
