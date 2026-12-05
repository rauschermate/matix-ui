import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

export const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    position: 'relative',
    overflow: 'hidden',
    width: '100%',
    height: '100%',
  },

  viewport: {
    width: '100%',
    height: '100%',
    overscrollBehavior: 'contain',
  },

  scrollbar: {
    boxSizing: 'border-box',
    display: 'flex',
    userSelect: 'none',
    touchAction: 'none',
    padding: '2px',
    backgroundColor: 'transparent',
    transition: 'background 160ms ease-out, opacity 160ms ease-out',
  },

  scrollbarVertical: {
    position: 'absolute',
    top: '0px',
    insetInlineEnd: '0px',
    bottom: '0px',
    width: '8px',
  },

  scrollbarHorizontal: {
    position: 'absolute',
    bottom: '0px',
    left: '0px',
    right: '0px',
    height: '8px',
    flexDirection: 'row',
  },

  thumb: {
    position: 'relative',
    flex: 1,
    backgroundColor: colors.border,
    borderRadius: '9999px',
    ':hover': {
      backgroundColor: colors.borderStrong,
    },
    // Before pseudo-element for hit target
    '::before': {
      content: '""',
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: '100%',
      height: '100%',
      minWidth: '44px',
      minHeight: '44px',
    },
  },

  corner: {
    backgroundColor: colors.bgSubtle,
    bottom: '0px',
    insetInlineEnd: '0px',
    position: 'absolute',
  },
});
