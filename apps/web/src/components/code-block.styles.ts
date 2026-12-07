import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  block: {
    marginBottom: 24,
  },
  // Room for the copy button in the top corner, so a long line wraps before it.
  copyable: {
    paddingInlineEnd: 48,
  },
});
