import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

// `:dir(rtl)` does not survive consumer CSS tooling. See Breadcrumb.
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';

export const styles = stylex.create({
  root: {
    display: 'flex',
    justifyContent: 'center',
    width: '100%',
  },

  list: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing['1'],
    margin: '0px',
    paddingInlineStart: '0px',
    listStyle: 'none',
  },

  // Content sites style every `li`; the gap does the spacing here.
  item: {
    display: 'inline-flex',
    margin: '0px',
  },

  link: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    // The md control height, the same as an md Button.
    minWidth: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2px)`,
    height: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2px)`,
    paddingInline: spacing['3'],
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
    textDecoration: 'none',
    cursor: 'pointer',
    outline: 'none',
    userSelect: 'none',
    transitionProperty: 'background-color, color',
    transitionDuration: '100ms',
    transitionTimingFunction: 'ease',
    // The transparent outline is the ring in forced colors. See Button.
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.borderFocus)}`,
      outline: '2px solid transparent',
    },
  },

  // Opts out of the forced-colors backplate, which hides HighlightText. See Button.
  linkActive: {
    forcedColorAdjust: 'none',
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    ':hover': {
      backgroundColor: colors.primaryHover,
    },
  },

  linkDisabled: {
    opacity: 0.5,
    pointerEvents: 'none',
  },

  stepLink: {
    gap: spacing['1'],
  },

  ellipsis: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2px)`,
    height: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2px)`,
    color: colors.fgMuted,
    userSelect: 'none',
  },

  icon: {
    display: 'inline-flex',
    fontSize: '14px',
    flexShrink: 0,
    transform: { default: 'none', [RTL]: 'scaleX(-1)' },
  },
});
