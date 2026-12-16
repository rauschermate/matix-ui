import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { zIndex } from '@matixui/tokens/z-index.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
// `:dir(rtl)` does not survive consumer CSS tooling. See Breadcrumb.
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';

const menuIn = stylex.keyframes({
  from: { opacity: 0, transform: 'scale(0.95) translateY(-4px)' },
  to: { opacity: 1, transform: 'scale(1) translateY(0)' },
});

const menuOut = stylex.keyframes({
  from: { opacity: 1, transform: 'scale(1) translateY(0)' },
  to: { opacity: 0, transform: 'scale(0.95) translateY(-4px)' },
});

export const styles = stylex.create({
  positioner: {
    zIndex: zIndex.popover,
  },

  popup: {
    zIndex: zIndex.popover,
    boxSizing: 'border-box',
    minWidth: '160px',
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.lg,
    boxShadow: surface.shadow,
    paddingBlock: spacing['1'],
    paddingInline: '0px',
    outline: 'none',
    // Base UI sets --available-height on the positioner. A long menu scrolls
    // inside the viewport instead of running off the screen.
    maxHeight: 'var(--available-height)',
    overflowX: 'hidden',
    overflowY: 'auto',
  },

  item: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['2'],
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
    lineHeight: lineHeight.none,
    color: colors.fgBase,
    cursor: 'pointer',
    outline: 'none',
    userSelect: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    borderWidth: 0,
    borderStyle: 'none',
    boxSizing: 'border-box',
    width: '100%',
    textAlign: 'start',
    textDecoration: 'none',
  },

  itemHighlighted: {
    backgroundColor: colors.bgSubtle,
  },

  itemDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },

  itemFocusVisible: {
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '-2px',
    boxShadow: {
      default: null,
      ':focus-visible': `inset 0 0 0 2px ${String(colors.borderFocus)}`,
    },
  },

  separator: {
    height: '1px',
    backgroundColor: colors.border,
    marginBlock: spacing['1'],
    marginInline: '0px',
  },

  label: {
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['3'],
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.fgMuted,
    userSelect: 'none',
  },

  submenuTrigger: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['2'],
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
    lineHeight: lineHeight.none,
    color: colors.fgBase,
    cursor: 'pointer',
    outline: 'none',
    userSelect: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    boxSizing: 'border-box',
    width: '100%',
    borderWidth: 0,
    borderStyle: 'none',
    textAlign: 'start',
  },

  submenuIcon: {
    display: 'inline-flex',
    flexShrink: 0,
    marginInlineStart: 'auto',
    fontSize: '14px',
    color: colors.fgMuted,
    transform: { default: 'none', [RTL]: 'scaleX(-1)' },
  },

  checkboxItem: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['2'],
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
    lineHeight: lineHeight.none,
    color: colors.fgBase,
    cursor: 'pointer',
    outline: 'none',
    userSelect: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    boxSizing: 'border-box',
    width: '100%',
    borderWidth: 0,
    borderStyle: 'none',
    textAlign: 'start',
  },

  radioItem: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['2'],
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
    lineHeight: lineHeight.none,
    color: colors.fgBase,
    cursor: 'pointer',
    outline: 'none',
    userSelect: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    boxSizing: 'border-box',
    width: '100%',
    borderWidth: 0,
    borderStyle: 'none',
    textAlign: 'start',
  },

  destructiveItem: {
    color: colors.destructive,
  },

  indicator: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: 14,
    height: 14,
  },

  indicatorHidden: {
    visibility: 'hidden',
  },

  // Forced colors would repaint the dot as Canvas and hide the checked state.
  radioDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    forcedColorAdjust: 'none',
    backgroundColor: { default: 'currentColor', '@media (forced-colors: active)': 'CanvasText' },
  },
});

export const overlayAnimations = stylex.create({
  popup: {
    animationName: {
      default: menuIn,
      [NO_MOTION]: 'none',
    },
    animationDuration: motion.durationFast,
    animationTimingFunction: motion.easingDefault,
    animationFillMode: 'both',

    ':is([data-ending-style])': {
      animationName: {
        default: menuOut,
        [NO_MOTION]: 'none',
      },
    },
  },
});
