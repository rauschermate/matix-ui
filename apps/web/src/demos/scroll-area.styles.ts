import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  frame: {
    height: 200,
    width: 300,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'var(--border)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  content: { padding: spacing['4'] },
  row: {
    fontSize: 13,
    paddingBlock: spacing['1.5'],
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: 'var(--border)',
  },
});
