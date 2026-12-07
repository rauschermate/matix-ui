import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';

export const styles = stylex.create({
  results: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: spacing['1.5'],
    minWidth: 0,
  },

  badge: {
    maxWidth: '100%',
    minWidth: 0,
  },

  // A text node in a flex box cannot take an ellipsis, so the text has its own box.
  text: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  // The transparent outline is the ring in forced colors. See Button.
  link: {
    display: 'inline-flex',
    maxWidth: '100%',
    minWidth: 0,
    borderRadius: radii.full,
    color: 'inherit',
    textDecorationLine: 'none',
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '2px',
  },

  linkBadge: {
    cursor: 'pointer',
    backgroundColor: { default: 'transparent', ':hover': colors.bgMuted },
  },
});
