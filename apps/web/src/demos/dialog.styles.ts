import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  footer: {
    display: 'flex',
    gap: spacing['2'],
    justifyContent: 'flex-end',
  },
});
