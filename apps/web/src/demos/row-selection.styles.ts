import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matix/tokens/spacing.stylex';

export const styles = stylex.create({
  // `width: 1` makes a table cell shrink to its content, so the column is only
  // as wide as the control plus its leading padding.
  selectCell: {
    width: 1,
    paddingInlineEnd: 0,
    whiteSpace: 'nowrap',
  },
  // The label is inline-flex by default, which parks the control on the text
  // baseline and leaves descender space under it. Block-level flex centres it
  // against the row instead.
  selectControl: {
    display: 'flex',
    alignItems: 'center',
  },
  // Pulls the first data column back toward the checkbox.
  firstDataCell: {
    paddingInlineStart: spacing['2'],
  },
});
