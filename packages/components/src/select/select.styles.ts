import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { zIndex } from '@matixui/tokens/z-index.stylex';

export const styles = stylex.create({
  trigger: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing['2'],
    width: '100%',
    fontFamily: 'inherit',
    fontWeight: fontWeight.normal,
    lineHeight: lineHeight.none,
    color: colors.fgBase,
    backgroundColor: {
      default: `var(${hooks.fieldBg}, ${String(colors.bgBase)})`,
      ':hover': colors.bgSubtle,
    },
    backdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    WebkitBackdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: {
      default: colors.border,
      ':hover': colors.borderFocus,
    },
    borderRadius: radii.md,
    outline: 'none',
    cursor: 'pointer',
    userSelect: 'none',
    boxSizing: 'border-box',
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },

  // The same height, padding, and font size as Input, so a Select and an Input
  // of one size stand at the same height in a row. The explicit height keeps
  // it there when a user stylesheet raises the line height.
  sm: {
    height: `calc(${String(fontSize.sm)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1.5'])} + 2px)`,
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['2.5'],
    fontSize: fontSize.sm,
  },
  md: {
    height: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2px)`,
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
  },
  lg: {
    height: `calc(${String(fontSize.md)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2.5'])} + 2px)`,
    paddingBlock: spacing['2.5'],
    paddingInline: spacing['4'],
    fontSize: fontSize.md,
  },

  triggerFocusVisible: {
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '2px',
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

  triggerOpen: {
    borderColor: colors.borderFocus,
  },

  // A long value stays on one line, so the trigger keeps its height.
  value: {
    flexGrow: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    textAlign: 'start',
  },

  valuePlaceholder: {
    color: colors.fgMuted,
  },

  // Zero height: the 16px chevron must not make the trigger taller than the
  // text line, or a small Select stands taller than a small Input.
  icon: {
    fontSize: '16px',
    display: 'inline-flex',
    alignItems: 'center',
    color: colors.fgMuted,
    flexShrink: 0,
    width: '16px',
    height: 0,
  },

  positioner: {
    zIndex: zIndex.popover,
  },

  popup: {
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
    minWidth: '180px',
    maxHeight: '320px',
    overflowY: 'auto',
    outline: 'none',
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
    outline: { default: 'none', ':focus': '2px solid transparent' },
    outlineOffset: '-2px',
    backgroundColor: {
      default: 'transparent',
    },
    ':focus': {
      backgroundColor: colors.bgSubtle,
    },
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
    // A flex box keeps the SVG off the text baseline, which pushes it down.
    display: 'flex',
    marginInlineStart: 'auto',
    color: colors.primary,
    width: '14px',
    height: '14px',
  },

  groupLabel: {
    paddingBlock: spacing['1'],
    paddingInline: spacing['2.5'],
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.fgMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },

  separator: {
    height: '1px',
    backgroundColor: colors.border,
    marginBlock: spacing['1'],
    marginInline: spacing['1'],
  },
});
