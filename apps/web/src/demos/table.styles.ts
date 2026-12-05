import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  // A header button has to carry the cell's own type styling, since it
  // replaces the header text rather than sitting beside it.
  sortButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['1'],
    background: 'none',
    borderStyle: 'none',
    padding: 0,
    font: 'inherit',
    color: 'inherit',
    cursor: 'pointer',
  },
});
