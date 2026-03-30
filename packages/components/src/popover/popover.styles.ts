import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { motion } from '@matix/tokens/motion.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

const popupIn = stylex.keyframes({
  from: { opacity: 0, transform: 'scale(0.95)' },
  to: { opacity: 1, transform: 'scale(1)' },
});

const popupOut = stylex.keyframes({
  from: { opacity: 1, transform: 'scale(1)' },
  to: { opacity: 0, transform: 'scale(0.95)' },
});

export const styles = stylex.create({
  popup: {
    zIndex: 50,
    backgroundColor: colors.bgBase,
    border: `1px solid ${String(colors.border)}`,
    borderRadius: '8px',
    boxShadow: `0 8px 24px rgba(0,0,0,0.1), 0 2px 8px rgba(0,0,0,0.06)`,
    padding: '16px',
    maxWidth: '360px',
    outline: 'none',
  },

  arrow: {
    fill: colors.bgBase,
    filter: `drop-shadow(0 -1px 0 ${String(colors.border)})`,
    width: '12px',
    height: '6px',
  },

  title: {
    fontSize: '14px',
    fontWeight: 600,
    color: colors.fgBase,
    margin: '0px 0px 4px',
  },

  description: {
    fontSize: '13px',
    lineHeight: 1.5,
    color: colors.fgMuted,
    margin: '0px',
  },

  closeButton: {
    position: 'absolute',
    top: '8px',
    right: '8px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    borderRadius: '4px',
    cursor: 'pointer',
    outline: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    color: colors.fgMuted,
    borderWidth: 0,
    borderStyle: 'none',
    fontSize: '14px',
  },

  closeButtonFocusVisible: {
    boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
  },
});

export const overlayAnimations = stylex.create({
  popup: {
    animationName: {
      default: popupIn,
      [NO_MOTION]: 'none',
    },
    animationDuration: motion.durationFast,
    animationTimingFunction: motion.easingDefault,
    animationFillMode: 'both',

    ':is([data-ending-style])': {
      animationName: {
        default: popupOut,
        [NO_MOTION]: 'none',
      },
    },
  },
});
