import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';
import { motion } from '@matix/tokens/motion.stylex';
import { surface } from '@matix/tokens/surface.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';
import { zIndex } from '@matix/tokens/z-index.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
const NARROW = '@media (max-width: 599px)';

// Base UI sets --toast-index, --toast-offset-y, --toast-height,
// --toast-frontmost-height and --toast-swipe-movement-{x,y} on each toast.
// --mtx-toast-dir is -1 when the stack grows up from the bottom edge, and 1
// when it grows down from the top edge.
const DIR = 'var(--mtx-toast-dir)';
const SWIPE_X = 'var(--toast-swipe-movement-x, 0px)';
const SWIPE_Y = 'var(--toast-swipe-movement-y, 0px)';
const EXPANDED_Y = `calc(${SWIPE_Y} + ${DIR} * (var(--toast-offset-y) + var(--toast-index) * var(--mtx-toast-gap)))`;

const spin = stylex.keyframes({
  to: { transform: 'rotate(360deg)' },
});

export const styles = stylex.create({
  viewport: {
    position: 'fixed',
    zIndex: zIndex.toast,
    width: { default: '356px', [NARROW]: 'auto' },
    insetInline: { default: null, [NARROW]: spacing['4'] },
    outline: 'none',
  },

  bottom: {
    '--mtx-toast-dir': '-1',
    bottom: { default: spacing['6'], [NARROW]: spacing['4'] },
  },
  top: {
    '--mtx-toast-dir': '1',
    top: { default: spacing['6'], [NARROW]: spacing['4'] },
  },
  left: {
    left: { default: spacing['6'], [NARROW]: spacing['4'] },
  },
  right: {
    right: { default: spacing['6'], [NARROW]: spacing['4'] },
  },
  start: {
    insetInlineStart: { default: spacing['6'], [NARROW]: spacing['4'] },
  },
  end: {
    insetInlineEnd: { default: spacing['6'], [NARROW]: spacing['4'] },
  },
  center: {
    left: { default: '50%', [NARROW]: spacing['4'] },
    transform: { default: 'translateX(-50%)', [NARROW]: 'none' },
  },

  toast: {
    '--mtx-toast-gap': '14px',
    '--mtx-toast-peek': '14px',
    '--mtx-toast-scale': 'max(0, 1 - var(--toast-index) * 0.05)',
    '--mtx-toast-shrink': 'calc(1 - var(--mtx-toast-scale))',
    // Toasts behind the front one take its height, so they peek out evenly.
    '--mtx-toast-height': 'var(--toast-frontmost-height, var(--toast-height))',
    '--mtx-toast-expanded-y': EXPANDED_Y,
    position: 'absolute',
    insetInline: 0,
    boxSizing: 'border-box',
    zIndex: 'calc(1000 - var(--toast-index))',
    height: 'var(--mtx-toast-height)',
    transform: `translateX(${SWIPE_X}) translateY(calc(${SWIPE_Y} + ${DIR} * (var(--toast-index) * var(--mtx-toast-peek) + var(--mtx-toast-shrink) * var(--mtx-toast-height)))) scale(var(--mtx-toast-scale))`,
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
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
      height: 'calc(var(--mtx-toast-gap) + 1px)',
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
    boxSizing: 'border-box',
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
    color: colors.fgBase,
  },

  description: {
    margin: 0,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgMuted,
  },

  close: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    alignSelf: 'flex-start',
    width: '24px',
    height: '24px',
    padding: 0,
    borderStyle: 'none',
    borderRadius: radii.sm,
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    color: {
      default: colors.fgMuted,
      ':hover': colors.fgBase,
    },
    cursor: 'pointer',
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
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
