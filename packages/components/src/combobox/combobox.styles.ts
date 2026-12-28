import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { zIndex } from '@matixui/tokens/z-index.stylex';

export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
  },

  input: {
    display: 'block',
    width: '100%',
    // An explicit height, as on Input: Chrome ignores a line height below the font's normal one.
    height: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2px)`,
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    paddingInlineEnd: spacing['8'],
    fontSize: fontSize.base,
    fontFamily: 'inherit',
    lineHeight: lineHeight.none,
    color: colors.fgBase,
    backgroundColor: {
      default: `var(${hooks.fieldBg}, ${String(colors.bgBase)})`,
      ':hover': colors.bgSubtle,
      ':focus': `var(${hooks.fieldBg}, ${String(colors.bgBase)})`,
    },
    backdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    WebkitBackdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: {
      default: colors.border,
      ':hover': colors.borderFocus,
      ':focus': colors.borderFocus,
    },
    borderRadius: radii.md,
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    boxSizing: 'border-box',
    '::placeholder': {
      color: colors.fgMuted,
    },
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

  inputOpen: {
    borderColor: colors.borderFocus,
  },

  trigger: {
    fontSize: '16px',
    fontFamily: 'inherit',
    position: 'absolute',
    insetInlineEnd: spacing['2.5'],
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '16px',
    height: '16px',
    padding: 0,
    borderWidth: 0,
    borderStyle: 'none',
    backgroundColor: 'transparent',
    color: colors.fgMuted,
    cursor: 'pointer',
    transitionProperty: 'transform',
    transitionDuration: {
      default: motion.durationFast,
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },

  triggerOpen: {
    transform: 'rotate(180deg)',
  },

  triggerDisabled: {
    cursor: 'not-allowed',
    opacity: 0.5,
  },

  positioner: {
    zIndex: zIndex.popover,
  },

  popup: {
    boxSizing: 'border-box',
    width: 'var(--anchor-width)',
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.lg,
    boxShadow: surface.shadow,
    padding: spacing['1'],
    maxHeight: '320px',
    overflowY: 'auto',
  },

  item: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['2'],
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['2.5'],
    fontSize: fontSize.base,
    color: colors.fgBase,
    borderRadius: radii.sm,
    cursor: 'pointer',
    userSelect: 'none',
    outline: 'none',
  },

  // Forced colors paints bgSubtle as Canvas, which would hide the active option.
  itemHighlighted: {
    forcedColorAdjust: 'none',
    backgroundColor: { default: colors.bgSubtle, '@media (forced-colors: active)': 'Highlight' },
    color: { default: null, '@media (forced-colors: active)': 'HighlightText' },
  },

  itemSelected: {
    fontWeight: fontWeight.medium,
    color: `var(${hooks.primaryText}, ${String(colors.primary)})`,
  },

  itemDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },

  itemIndicator: {
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    marginInlineStart: 'auto',
  },

  emptyMessage: {
    paddingBlock: spacing['3'],
    paddingInline: spacing['2.5'],
    fontSize: fontSize.sm,
    color: colors.fgMuted,
    textAlign: 'center',
  },
});
