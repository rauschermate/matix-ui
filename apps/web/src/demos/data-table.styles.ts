import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  narrowInput: {
    maxWidth: 260,
  },
  // Fills the pagination slot so the auto margin below has room to work.
  pager: {
    display: 'flex',
    flexGrow: 1,
    gap: 8,
    alignItems: 'center',
  },
  pagerCount: {
    fontSize: 13,
    color: 'var(--fg-muted)',
    // Pushes the controls to the opposite edge, keeping them grouped.
    marginInlineEnd: 'auto',
  },
});
