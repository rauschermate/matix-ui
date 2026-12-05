import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { zIndex } from '@matixui/tokens/z-index.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { surface } from '@matixui/tokens/surface.stylex';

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
    backdropFilter: `var(${hooks.overlayBackdropFilter}, none)`,
    WebkitBackdropFilter: `var(${hooks.overlayBackdropFilter}, none)`,
    zIndex: zIndex.overlay,
  },

  popup: {
    position: 'fixed',
    boxSizing: 'border-box',
    top: '50%',
    left: '50%',
    translate: '-50% -50%',
    zIndex: zIndex.modal,
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.xl,
    boxShadow: surface.shadow,
    padding: spacing['6'],
    width: `calc(100% - 2 * ${String(spacing['4'])})`,
    maxWidth: '480px',
    maxHeight: '85vh',
    overflowY: 'auto',
    outline: 'none',
  },

  title: {
    // Room for the absolute close button, so a long title never runs under it.
    paddingInlineEnd: spacing['7'],
    overflowWrap: 'anywhere',
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.tight,
    color: colors.fgBase,
    marginBottom: spacing['2'],
    margin: '0px',
  },

  description: {
    overflowWrap: 'anywhere',
    fontSize: fontSize.base,
    lineHeight: lineHeight.relaxed,
    color: colors.fgMuted,
    marginBottom: spacing['5'],
    margin: '0px',
  },

  closeButton: {
    position: 'absolute',
    top: spacing['4'],
    insetInlineEnd: spacing['4'],
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    padding: '0px',
    borderRadius: radii.md,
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
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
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
