import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  count: {
    fontSize: 13,
    color: 'var(--fg-muted)',
    minHeight: 20,
    fontVariantNumeric: 'tabular-nums',
  },
  // The checkbox column carries no text, so it only needs room for the control.
  selectCell: {
    width: 44,
    paddingInlineEnd: 0,
  },
});
