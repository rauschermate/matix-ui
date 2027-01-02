import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { shadows } from '@matixui/tokens/shadows.stylex';
import { zIndex } from '@matixui/tokens/z-index.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
const WIDE = '@media (min-width: 600px)';

// Base UI sets --toast-index, --toast-offset-y, --toast-height,
// --toast-frontmost-height and --toast-swipe-movement-{x,y} on each toast.
// --mtx-toast-dir is -1 when the stack grows up from the bottom edge, and 1
// when it grows down from the top edge.
const DIR = 'var(--mtx-toast-dir)';
const SWIPE_X = 'var(--toast-swipe-movement-x, 0px)';
const SWIPE_Y = 'var(--toast-swipe-movement-y, 0px)';
const EXPANDED_Y = `calc(${SWIPE_Y} + ${DIR} * (var(--toast-offset-y) + var(--toast-index) * 14px))`;

const spin = stylex.keyframes({
  to: { transform: 'rotate(360deg)' },
});

export const styles = stylex.create({
  viewport: {
    position: 'fixed',
    zIndex: zIndex.toast,
    width: { default: 'auto', [WIDE]: '356px' },
    insetInline: { default: spacing['4'], [WIDE]: 'auto' },
    outline: 'none',
  },

  bottom: {
    '--mtx-toast-dir': '-1',
    bottom: { default: spacing['4'], [WIDE]: spacing['6'] },
  },
  top: {
    '--mtx-toast-dir': '1',
    top: { default: spacing['4'], [WIDE]: spacing['6'] },
  },
  // A narrow page keeps the `insetInline` of the viewport style.
  left: {
    left: { default: null, [WIDE]: spacing['6'] },
  },
  right: {
    right: { default: null, [WIDE]: spacing['6'] },
  },
  start: {
    insetInlineStart: { default: null, [WIDE]: spacing['6'] },
  },
  end: {
    insetInlineEnd: { default: null, [WIDE]: spacing['6'] },
  },
  center: {
    left: { default: null, [WIDE]: '50%' },
    transform: { default: null, [WIDE]: 'translateX(-50%)' },
  },

  toast: {
    '--mtx-toast-scale': 'max(0, 1 - var(--toast-index) * 0.05)',
    // Toasts behind the front one take its height, so they peek out evenly.
    '--mtx-toast-height': 'var(--toast-frontmost-height, var(--toast-height))',
    '--mtx-toast-expanded-y': EXPANDED_Y,
    position: 'absolute',
    insetInline: 0,
    boxSizing: 'border-box',
    zIndex: 'calc(1000 - var(--toast-index))',
    height: 'var(--mtx-toast-height)',
    transform: `translateX(${SWIPE_X}) translateY(calc(${SWIPE_Y} + ${DIR} * (var(--toast-index) * 14px + (1 - var(--mtx-toast-scale)) * var(--mtx-toast-height)))) scale(var(--mtx-toast-scale))`,
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
    // The blur of the toast is enough for its buttons. See `surfaceStyles`.
    '--mtx-btn-backdrop-filter': 'none',
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.lg,
    boxShadow: shadows.lg,
    color: colors.fgBase,
    cursor: 'default',
    userSelect: 'none',
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '-2px',
    transitionProperty: {
      default: 'transform, opacity, height',
      [NO_MOTION]: 'opacity, height',
    },
    transitionDuration: `400ms, 400ms, ${String(motion.durationNormal)}`,
    transitionTimingFunction: motion.easingEnter,
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    // Fills the gap to the next toast, so the stack stays expanded while the
    // pointer crosses it.
    '::after': {
      content: '""',
      position: 'absolute',
      insetInline: 0,
      height: '15px',
    },
  },

  fromBottom: {
    bottom: 0,
    transformOrigin: 'bottom center',
    '::after': { top: '100%' },
  },
  fromTop: {
    top: 0,
    transformOrigin: 'top center',
    '::after': { bottom: '100%' },
  },

  expanded: {
    height: 'var(--toast-height)',
    transform: `translateX(${SWIPE_X}) translateY(var(--mtx-toast-expanded-y))`,
  },

  swiping: {
    transitionDuration: `0s, 400ms, ${String(motion.durationNormal)}`,
  },

  hidden: {
    opacity: 0,
  },

  enterExit: {
    opacity: 0,
    transform: `translateY(calc(${DIR} * -150%))`,
  },

  noMotion: {
    transitionProperty: 'none',
  },

  content: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['3'],
    padding: spacing['4'],
    overflow: 'hidden',
    transitionProperty: 'opacity',
    transitionDuration: motion.durationModerate,
    transitionTimingFunction: motion.easingEnter,
  },

  icon: {
    fontSize: '16px',
    display: 'inline-flex',
    flexShrink: 0,
    alignSelf: 'flex-start',
    // Centers the 16px icon on the 20px first line of the title.
    marginBlockStart: '2px',
  },
  info: { color: colors.info },
  success: { color: colors.success },
  warning: { color: colors.warning },
  error: { color: colors.destructive },
  loading: {
    color: colors.fgMuted,
    animationName: spin,
    animationDuration: { default: '0.8s', [NO_MOTION]: '2s' },
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },

  text: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    flex: 1,
    minWidth: 0,
    overflowWrap: 'anywhere',
  },

  title: {
    margin: 0,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: '20px',
  },

  description: {
    margin: 0,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgMuted,
  },

  close: {
    fontSize: '14px',
    alignSelf: 'flex-start',
    flexShrink: 0,
    width: '24px',
    height: '24px',
    padding: 0,
  },
});

// Keyed by Base UI's swipe direction, so the toast reads its exit style directly.
export const swipeOut = stylex.create({
  up: {
    transform: `translateY(calc(${SWIPE_Y} - 150%))`,
  },
  down: {
    transform: `translateY(calc(${SWIPE_Y} + 150%))`,
  },
  left: {
    transform: `translateX(calc(${SWIPE_X} - 150%)) translateY(var(--mtx-toast-expanded-y))`,
  },
  right: {
    transform: `translateX(calc(${SWIPE_X} + 150%)) translateY(var(--mtx-toast-expanded-y))`,
  },
});
