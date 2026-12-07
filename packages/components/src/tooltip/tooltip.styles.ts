import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { zIndex } from '@matixui/tokens/z-index.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

const tooltipIn = stylex.keyframes({
  from: { opacity: 0, transform: 'scale(0.95)' },
  to: { opacity: 1, transform: 'scale(1)' },
});

const tooltipOut = stylex.keyframes({
  from: { opacity: 1, transform: 'scale(1)' },
  to: { opacity: 0, transform: 'scale(0.95)' },
});

export const styles = stylex.create({
  positioner: {
    zIndex: zIndex.tooltip,
  },

  popup: {
    zIndex: zIndex.tooltip,
    boxSizing: 'border-box',
    backgroundColor: colors.bgInverse,
    color: colors.fgInverse,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.snug,
    borderRadius: radii.md,
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['2.5'],
    maxWidth: '240px',
    userSelect: 'none',
    // Forced colors drops the fill and the shadow, so the popup needs an edge.
    borderStyle: 'solid',
    borderWidth: { default: 0, '@media (forced-colors: active)': '1px' },
    borderColor: 'CanvasText',
    boxShadow: `0 4px 12px rgba(0,0,0,0.15)`,
    position: 'relative',
    '--mtx-arrow-size': '5px',
  },

  arrowTip: {
    backgroundColor: colors.bgInverse,
  },
});

export const overlayAnimations = stylex.create({
  popup: {
    animationName: {
      default: tooltipIn,
      [NO_MOTION]: 'none',
    },
    animationDuration: motion.durationFast,
    animationTimingFunction: motion.easingDefault,
    animationFillMode: 'both',

    // Base UI sets `data-instant` when a tooltip opens at once in a provider
    // group, or on focus. An animation there would undo the instant open.
    ':is([data-instant])': {
      animationName: 'none',
    },

    ':is([data-ending-style])': {
      animationName: {
        default: tooltipOut,
        [NO_MOTION]: 'none',
      },
    },
  },
});
