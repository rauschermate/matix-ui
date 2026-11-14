import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  bar: {
    minHeight: 32,
  },
  count: {
    fontSize: 13,
    color: 'var(--fg-muted)',
    marginInlineEnd: 'auto',
    fontVariantNumeric: 'tabular-nums',
  },
});
