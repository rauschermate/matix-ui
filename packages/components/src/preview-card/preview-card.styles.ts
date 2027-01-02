import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { zIndex } from '@matixui/tokens/z-index.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
const STARTING = ':is([data-starting-style])';
const ENDING = ':is([data-ending-style])';

export const styles = stylex.create({
  trigger: {
    color: `var(${hooks.primaryText}, ${String(colors.primary)})`,
    textDecorationLine: 'underline',
    textDecorationThickness: '1px',
    textUnderlineOffset: '0.2em',
    textDecorationColor: {
      default: `color-mix(in oklab, currentColor 40%, transparent)`,
      ':hover': 'currentColor',
    },
    borderRadius: radii.sm,
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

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
    maxWidth: 'min(360px, calc(100vw - 16px))',
    color: colors.fgBase,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    outline: 'none',
    // The arrow sits outside the popup box and measures from it.
    position: 'relative',
    '--mtx-arrow-border': surface.borderWidth,
  },

  arrowTip: {
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
  },
});

// A transition, not a keyframe: the pointer can cross a trigger again while
// the card closes, and a transition turns back from where it is.
export const overlayAnimations = stylex.create({
  popup: {
    transformOrigin: 'var(--transform-origin)',
    transitionProperty: { default: 'opacity, transform', [NO_MOTION]: 'opacity' },
    transitionDuration: {
      default: motion.durationModerate,
      [ENDING]: motion.durationNormal,
      // Base UI sets `data-instant` on a keyboard open. Motion there only slows the reader.
      ':is([data-instant])': '0ms',
    },
    transitionTimingFunction: motion.easingEnter,
    opacity: { default: 1, [STARTING]: 0, [ENDING]: 0 },
    transform: { default: null, [STARTING]: 'scale(0.96)', [ENDING]: 'scale(0.96)' },
  },
});
