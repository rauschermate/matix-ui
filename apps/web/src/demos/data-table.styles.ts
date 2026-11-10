import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  narrowInput: {
    maxWidth: 260,
  },
  pager: {
    display: 'flex',
    gap: 8,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  pagerCount: {
    fontSize: 13,
    color: 'var(--fg-muted)',
  },
});
