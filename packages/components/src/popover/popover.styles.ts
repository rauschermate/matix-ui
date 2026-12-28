import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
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

  arrowTip: {
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
  },

  title: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.fgBase,
    margin: `0px 0px ${String(spacing['1'])}`,
  },

  description: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgMuted,
    margin: '0px',
  },

  closeButton: {
    position: 'absolute',
    top: spacing['2'],
    insetInlineEnd: spacing['2'],
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    borderRadius: radii.sm,
    cursor: 'pointer',
    outline: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    color: colors.fgMuted,
    borderWidth: 0,
    borderStyle: 'none',
    fontSize: fontSize.base,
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
