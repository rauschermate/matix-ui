import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  // `width: 1` makes a table cell shrink to its content, so the column is only
  // as wide as the control plus its padding. `lineHeight: 0` collapses the line
  // box the inline control would otherwise sit on, which is what left descender
  // space under it and pushed it off centre.
  selectCell: {
    width: 1,
    paddingInline: spacing['2'],
    lineHeight: 0,
    whiteSpace: 'nowrap',
  },
  // The checkbox column already supplies the 8px gap with its trailing
  // padding, so the first data column adds none of its own.
  firstDataCell: {
    paddingInlineStart: 0,
  },
  count: {
    fontSize: 13,
    color: 'var(--fg-muted)',
    fontVariantNumeric: 'tabular-nums',
    marginBlockStart: spacing['2'],
  },
});
