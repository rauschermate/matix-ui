import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { zIndex } from '@matixui/tokens/z-index.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

const popupIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(-4px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
});
const popupOut = stylex.keyframes({
  from: { opacity: 1, transform: 'translateY(0)' },
  to: { opacity: 0, transform: 'translateY(-4px)' },
});

export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'inline-flex',
    color: colors.fgBase,
  },

  list: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['1'],
    margin: '0px',
    paddingInlineStart: '0px',
    listStyle: 'none',
  },

  item: {
    position: 'relative',
  },

  trigger: {
    fontFamily: 'inherit',
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['1'],
    paddingBlock: spacing['2'],
    paddingInline: spacing['2'],
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.none,
    color: colors.fgBase,
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    borderRadius: radii.md,
    borderWidth: 0,
    borderStyle: 'none',
    cursor: 'pointer',
    outline: 'none',
    userSelect: 'none',
  },

  triggerOpen: {
    backgroundColor: colors.bgSubtle,
  },

  // The transparent outline is the ring in forced colors. See Button.
  triggerFocusVisible: {
    boxShadow: { default: null, ':focus-visible': `0 0 0 2px ${String(colors.borderFocus)}` },
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
  },

  icon: {
    display: 'inline-flex',
    fontSize: '12px',
    transitionProperty: 'transform',
    transitionDuration: { default: motion.durationFast, [NO_MOTION]: '0s' },
    transitionTimingFunction: motion.easingDefault,
  },

  iconOpen: {
    transform: 'rotate(180deg)',
  },

  link: {
    display: 'inline-flex',
    alignItems: 'center',
    paddingBlock: spacing['2'],
    paddingInline: spacing['2'],
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.none,
    color: colors.fgBase,
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    borderRadius: radii.md,
    textDecoration: 'none',
    outline: 'none',
  },

  linkFocusVisible: {
    boxShadow: { default: null, ':focus-visible': `0 0 0 2px ${String(colors.borderFocus)}` },
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
  },

  positioner: {
    zIndex: zIndex.popover,
  },

  popup: {
    position: 'relative',
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.lg,
    boxShadow: surface.shadow,
    overflow: 'hidden',
    outline: 'none',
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

  viewport: {
    position: 'relative',
    overflow: 'hidden',
    transitionProperty: 'width, height',
    transitionDuration: { default: motion.durationNormal, [NO_MOTION]: '0s' },
    transitionTimingFunction: motion.easingDefault,
  },

  content: {
    padding: spacing['3'],
    minWidth: '240px',
  },
});
