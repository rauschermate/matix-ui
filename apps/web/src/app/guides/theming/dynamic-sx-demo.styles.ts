import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  stack: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing['4'],
  },
  row: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: spacing['2'],
  },
  tone: (color: string) => ({
    color,
    borderColor: color,
  }),
  width: (width: string) => ({
    width,
  }),
});
