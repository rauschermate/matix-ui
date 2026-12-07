import * as stylex from '@stylexjs/stylex';
import { fontSize } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  item: {
    minWidth: 0,
  },

  link: {
    textDecorationLine: 'none',
  },

  // The link carries the row marker, so its hover reaches the title.
  title: {
    textDecorationLine: {
      default: 'none',
      [stylex.when.ancestor(':hover')]: 'underline',
    },
    textUnderlineOffset: '0.2em',
  },

  // Smaller than the title, so each title and its host read as one pair.
  detail: {
    fontSize: fontSize.xs,
  },
});
