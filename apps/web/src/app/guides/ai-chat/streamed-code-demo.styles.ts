import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  demo: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['3'],
    width: '100%',
    maxWidth: 640,
  },
  button: {
    alignSelf: 'flex-start',
  },
});
