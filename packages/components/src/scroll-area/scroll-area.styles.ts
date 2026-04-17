import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

export const styles = stylex.create({
  root: {
    position: 'relative',
    overflow: 'hidden',
  },

  viewport: {
    width: '100%',
    height: '100%',
    overflowX: 'hidden',
    overflowY: 'scroll',
    scrollbarWidth: 'none',
    // Hide native scrollbar — replaced by custom scrollbar
    '::-webkit-scrollbar': {
      display: 'none',
    },
  },

  viewportBothAxes: {
    overflowX: 'scroll',
    overflowY: 'scroll',
  },

  viewportHorizontal: {
    overflowX: 'scroll',
    overflowY: 'hidden',
  },

  scrollbar: {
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
    right: '0px',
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
    right: '0px',
    position: 'absolute',
  },
});
