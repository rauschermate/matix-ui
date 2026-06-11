import * as stylex from '@stylexjs/stylex';
import { motion } from '@matix/tokens/index.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

// ─── Keyframes (inlined for StyleX Babel plugin cross-file compilation) ──────

const fadeIn = stylex.keyframes({
  from: { opacity: 0 },
  to:   { opacity: 1 },
});

const fadeOut = stylex.keyframes({
  from: { opacity: 1 },
  to:   { opacity: 0 },
});

const scalePopupIn = stylex.keyframes({
  from: { opacity: 0, transform: 'scale(0.97)' },
  to:   { opacity: 1, transform: 'scale(1)' },
});

const scalePopupOut = stylex.keyframes({
  from: { opacity: 1, transform: 'scale(1)' },
  to:   { opacity: 0, transform: 'scale(0.97)' },
});

const slideFromTopIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(-6px)' },
  to:   { opacity: 1, transform: 'translateY(0)' },
});

const slideFromTopOut = stylex.keyframes({
  from: { opacity: 1, transform: 'translateY(0)' },
  to:   { opacity: 0, transform: 'translateY(-6px)' },
});

const slideFromBottomIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(6px)' },
  to:   { opacity: 1, transform: 'translateY(0)' },
});

const slideFromBottomOut = stylex.keyframes({
  from: { opacity: 1, transform: 'translateY(0)' },
  to:   { opacity: 0, transform: 'translateY(6px)' },
});

const tooltipSlideIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(4px) scale(0.98)' },
  to:   { opacity: 1, transform: 'translateY(0) scale(1)' },
});

const tooltipSlideOut = stylex.keyframes({
  from: { opacity: 1, transform: 'translateY(0) scale(1)' },
  to:   { opacity: 0, transform: 'translateY(4px) scale(0.98)' },
});

const collapsibleContentIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(-4px)' },
  to:   { opacity: 1, transform: 'translateY(0)' },
});

const collapsibleContentOut = stylex.keyframes({
  from: { opacity: 1, transform: 'translateY(0)' },
  to:   { opacity: 0, transform: 'translateY(-4px)' },
});

const pulse = stylex.keyframes({
  '0%':   { opacity: 1 },
  '50%':  { opacity: 0.4 },
  '100%': { opacity: 1 },
});

const spin = stylex.keyframes({
  from: { transform: 'rotate(0deg)' },
  to:   { transform: 'rotate(360deg)' },
});

// ─── Base Transitions ─────────────────────────────────────────────────────────

export const animationStyles: ReturnType<typeof stylex.create> = stylex.create({
  transition: {
    transitionProperty: 'background-color, background-image, color, border-color, opacity, box-shadow, transform, backdrop-filter',
    transitionDuration: {
      default:    motion.durationFast,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },

  transitionSlow: {
    transitionProperty: 'background-color, color, border-color, opacity, box-shadow, transform',
    transitionDuration: {
      default:    motion.durationModerate,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },

  fadeIn: {
    animationName: fadeIn,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  spin: {
    animationName: spin,
    animationDuration: '700ms',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
    animationFillMode: 'both',
  },

  pulse: {
    animationName: pulse,
    animationDuration: '1.8s',
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
    animationFillMode: 'both',
  },
});

// ─── Overlay Animation Presets ────────────────────────────────────────────────

export const overlayAnimations: ReturnType<typeof stylex.create> = stylex.create({
  overlayFadeIn: {
    animationName: fadeIn,
    animationDuration: {
      default:    motion.durationModerate,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  overlayFadeOut: {
    animationName: fadeOut,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingExit,
    animationFillMode: 'both',
  },

  popupScaleIn: {
    animationName: scalePopupIn,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  popupScaleOut: {
    animationName: scalePopupOut,
    animationDuration: {
      default:    motion.durationFast,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingExit,
    animationFillMode: 'both',
  },

  tooltipSlideIn: {
    animationName: tooltipSlideIn,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  tooltipSlideOut: {
    animationName: tooltipSlideOut,
    animationDuration: {
      default:    motion.durationFast,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingExit,
    animationFillMode: 'both',
  },

  menuSlideIn: {
    animationName: slideFromTopIn,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  menuSlideOut: {
    animationName: slideFromTopOut,
    animationDuration: {
      default:    motion.durationFast,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingExit,
    animationFillMode: 'both',
  },

  menuSlideUpIn: {
    animationName: slideFromBottomIn,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  menuSlideUpOut: {
    animationName: slideFromBottomOut,
    animationDuration: {
      default:    motion.durationFast,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingExit,
    animationFillMode: 'both',
  },

  collapsibleExpand: {
    animationName: collapsibleContentIn,
    animationDuration: {
      default:    motion.durationModerate,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  collapsibleCollapse: {
    animationName: collapsibleContentOut,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingExit,
    animationFillMode: 'both',
  },
});
