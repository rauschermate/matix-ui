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
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';

// ── Keyframes ───────────────────────────────────────────────────────
// Separate in/out keyframes per side. Base UI toggles `data-ending-style`
// during exit, which we key off to swap to the reverse animation.

const backdropIn = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});
const backdropOut = stylex.keyframes({
  from: { opacity: 1 },
  to: { opacity: 0 },
});

const slideInLeft = stylex.keyframes({
  from: { transform: 'translateX(-100%)' },
  to: { transform: 'translateX(0)' },
});
const slideOutLeft = stylex.keyframes({
  from: { transform: 'translateX(0)' },
  to: { transform: 'translateX(-100%)' },
});

const slideInRight = stylex.keyframes({
  from: { transform: 'translateX(100%)' },
  to: { transform: 'translateX(0)' },
});
const slideOutRight = stylex.keyframes({
  from: { transform: 'translateX(0)' },
  to: { transform: 'translateX(100%)' },
});

const slideInTop = stylex.keyframes({
  from: { transform: 'translateY(-100%)' },
  to: { transform: 'translateY(0)' },
});
const slideOutTop = stylex.keyframes({
  from: { transform: 'translateY(0)' },
  to: { transform: 'translateY(-100%)' },
});

const slideInBottom = stylex.keyframes({
  from: { transform: 'translateY(100%)' },
  to: { transform: 'translateY(0)' },
});
const slideOutBottom = stylex.keyframes({
  from: { transform: 'translateY(0)' },
  to: { transform: 'translateY(100%)' },
});

// ── Base styles ─────────────────────────────────────────────────────

export const styles = stylex.create({
  backdrop: {
    position: 'fixed',
    inset: '0px',
    backgroundColor: colors.overlay,
    backdropFilter: `var(${hooks.overlayBackdropFilter}, none)`,
    WebkitBackdropFilter: `var(${hooks.overlayBackdropFilter}, none)`,
    zIndex: zIndex.overlay,
  },

  popupBase: {
    position: 'fixed',
    boxSizing: 'border-box',
    zIndex: zIndex.modal,
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    boxShadow: surface.shadow,
    padding: spacing['6'],
    overflowY: 'auto',
    outline: 'none',
    display: 'flex',
    flexDirection: 'column',
  },

  // ── Side placement ──
  sideLeft: {
    top: '0px',
    left: '0px',
    bottom: '0px',
    width: '100%',
    maxWidth: '360px',
    borderWidth: '0px 1px 0px 0px',
    borderTopRightRadius: radii.lg,
    borderBottomRightRadius: radii.lg,
  },
  sideRight: {
    top: '0px',
    right: '0px',
    bottom: '0px',
    width: '100%',
    maxWidth: '360px',
    borderWidth: '0px 0px 0px 1px',
    borderTopLeftRadius: radii.lg,
    borderBottomLeftRadius: radii.lg,
  },
  sideStart: {
    top: '0px',
    insetInlineStart: '0px',
    bottom: '0px',
    width: '100%',
    maxWidth: '360px',
    borderWidth: '0px',
    borderInlineEndWidth: '1px',
    borderStartEndRadius: radii.lg,
    borderEndEndRadius: radii.lg,
  },
  sideEnd: {
    top: '0px',
    insetInlineEnd: '0px',
    bottom: '0px',
    width: '100%',
    maxWidth: '360px',
    borderWidth: '0px',
    borderInlineStartWidth: '1px',
    borderStartStartRadius: radii.lg,
    borderEndStartRadius: radii.lg,
  },
  sideTop: {
    top: '0px',
    left: '0px',
    right: '0px',
    height: 'auto',
    maxHeight: '80vh',
    borderWidth: '0px 0px 1px 0px',
    borderBottomLeftRadius: radii.lg,
    borderBottomRightRadius: radii.lg,
  },
  sideBottom: {
    bottom: '0px',
    left: '0px',
    right: '0px',
    height: 'auto',
    maxHeight: '80vh',
    borderWidth: '1px 0px 0px 0px',
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
  },

  title: {
    // Room for the absolute close button, so a long title never runs under it.
    paddingInlineEnd: spacing['7'],
    overflowWrap: 'anywhere',
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.tight,
    color: colors.fgBase,
    margin: '0px',
  },

  description: {
    overflowWrap: 'anywhere',
    fontSize: fontSize.sm,
    lineHeight: lineHeight.relaxed,
    color: colors.fgMuted,
    margin: '0px',
    marginTop: spacing['1'],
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
    padding: 0,
    borderRadius: radii.md,
    cursor: 'pointer',
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    color: colors.fgMuted,
    borderWidth: 0,
    borderStyle: 'none',
    boxShadow: {
      default: 'none',
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },
});

// ── Animations ──────────────────────────────────────────────────────
// Gated by MatixProvider animate flag AND prefers-reduced-motion media query.

export const overlayAnimations = stylex.create({
  backdrop: {
    animationName: {
      default: backdropIn,
      [NO_MOTION]: 'none',
    },
    animationDuration: motion.durationNormal,
    animationTimingFunction: motion.easingDefault,
    animationFillMode: 'both',
    ':is([data-ending-style])': {
      animationName: {
        default: backdropOut,
        [NO_MOTION]: 'none',
      },
    },
  },

  popupLeft: {
    animationName: {
      default: slideInLeft,
      [NO_MOTION]: 'none',
    },
    animationDuration: motion.durationNormal,
    animationTimingFunction: motion.easingDefault,
    animationFillMode: 'both',
    ':is([data-ending-style])': {
      animationName: {
        default: slideOutLeft,
        [NO_MOTION]: 'none',
      },
    },
  },
  popupRight: {
    animationName: {
      default: slideInRight,
      [NO_MOTION]: 'none',
    },
    animationDuration: motion.durationNormal,
    animationTimingFunction: motion.easingDefault,
    animationFillMode: 'both',
    ':is([data-ending-style])': {
      animationName: {
        default: slideOutRight,
        [NO_MOTION]: 'none',
      },
    },
  },
  // The keyframes move along the physical x axis, so RTL swaps them.
  popupStart: {
    animationName: {
      default: slideInLeft,
      [RTL]: { default: slideInRight, [NO_MOTION]: 'none' },
      [NO_MOTION]: 'none',
    },
    animationDuration: motion.durationNormal,
    animationTimingFunction: motion.easingDefault,
    animationFillMode: 'both',
    ':is([data-ending-style])': {
      animationName: {
        default: slideOutLeft,
        [RTL]: { default: slideOutRight, [NO_MOTION]: 'none' },
        [NO_MOTION]: 'none',
      },
    },
  },
  popupEnd: {
    animationName: {
      default: slideInRight,
      [RTL]: { default: slideInLeft, [NO_MOTION]: 'none' },
      [NO_MOTION]: 'none',
    },
    animationDuration: motion.durationNormal,
    animationTimingFunction: motion.easingDefault,
    animationFillMode: 'both',
    ':is([data-ending-style])': {
      animationName: {
        default: slideOutRight,
        [RTL]: { default: slideOutLeft, [NO_MOTION]: 'none' },
        [NO_MOTION]: 'none',
      },
    },
  },
  popupTop: {
    animationName: {
      default: slideInTop,
      [NO_MOTION]: 'none',
    },
    animationDuration: motion.durationNormal,
    animationTimingFunction: motion.easingDefault,
    animationFillMode: 'both',
    ':is([data-ending-style])': {
      animationName: {
        default: slideOutTop,
        [NO_MOTION]: 'none',
      },
    },
  },
  popupBottom: {
    animationName: {
      default: slideInBottom,
      [NO_MOTION]: 'none',
    },
    animationDuration: motion.durationNormal,
    animationTimingFunction: motion.easingDefault,
    animationFillMode: 'both',
    ':is([data-ending-style])': {
      animationName: {
        default: slideOutBottom,
        [NO_MOTION]: 'none',
      },
    },
  },
});
