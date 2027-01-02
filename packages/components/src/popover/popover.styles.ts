import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { zIndex } from '@matixui/tokens/z-index.stylex';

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
  positioner: {
    zIndex: zIndex.popover,
  },

  popup: {
    zIndex: zIndex.popover,
    boxSizing: 'border-box',
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.lg,
    boxShadow: surface.shadow,
    padding: spacing['3'],
    maxWidth: '360px',
    outline: 'none',
    // The arrow sits outside the popup box and measures from it.
    position: 'relative',
    '--mtx-arrow-border': surface.borderWidth,
    // The date pickers use this style without `surfaceStyles`, to stay in the size budget.
    '--mtx-panel-bg': `var(${hooks.panelBgNested})`,
    '--mtx-panel-backdrop-filter': 'none',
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
