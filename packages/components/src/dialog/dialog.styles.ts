import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { motion } from '@matix/tokens/motion.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

// Enter keyframes
const backdropIn = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

const backdropOut = stylex.keyframes({
  from: { opacity: 1 },
  to: { opacity: 0 },
});

const popupIn = stylex.keyframes({
  from: { opacity: 0, transform: 'scale(0.96) translateY(-4px)' },
  to: { opacity: 1, transform: 'scale(1) translateY(0)' },
});

const popupOut = stylex.keyframes({
  from: { opacity: 1, transform: 'scale(1) translateY(0)' },
  to: { opacity: 0, transform: 'scale(0.96) translateY(-4px)' },
});

export const styles = stylex.create({
  backdrop: {
    position: 'fixed',
    inset: '0px',
    backgroundColor: colors.overlay,
    zIndex: 50,
  },

  popup: {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    zIndex: 51,
    backgroundColor: colors.bgBase,
    border: `1px solid ${String(colors.border)}`,
    borderRadius: '12px',
    boxShadow: `0 20px 60px rgba(0,0,0,0.15)`,
    padding: '24px',
    width: '100%',
    maxWidth: '480px',
    maxHeight: '85vh',
    overflowY: 'auto',
    outline: 'none',
  },

  title: {
    fontSize: '18px',
    fontWeight: 600,
    lineHeight: 1.3,
    color: colors.fgBase,
    marginBottom: '8px',
    margin: '0px',
  },

  description: {
    fontSize: '14px',
    lineHeight: 1.6,
    color: colors.fgMuted,
    marginBottom: '20px',
    margin: '0px',
  },

  closeButton: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    borderRadius: '6px',
    cursor: 'pointer',
    outline: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    color: colors.fgMuted,
    borderWidth: 0,
    borderStyle: 'none',
  },

  closeButtonFocusVisible: {
    boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
  },
});

export const overlayAnimations = stylex.create({
  backdrop: {
    animationName: {
      default: backdropIn,
      [NO_MOTION]: 'none',
    },
    animationDuration: motion.durationNormal,
    animationTimingFunction: motion.easingDefault,
    animationFillMode: 'both',

    // Exit animation using data-ending-style
    ':is([data-ending-style])': {
      animationName: {
        default: backdropOut,
        [NO_MOTION]: 'none',
      },
    },
  },

  popup: {
    animationName: {
      default: popupIn,
      [NO_MOTION]: 'none',
    },
    animationDuration: motion.durationNormal,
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
