import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'inline-flex',
    flexDirection: 'column',
    gap: spacing['1'],
    width: '100%',
  },

  group: {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'stretch',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: {
      default: colors.border,
      ':hover': colors.borderFocus,
      ':focus-within': colors.borderFocus,
    },
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: `var(${hooks.fieldBg}, ${String(colors.bgBase)})`,
    backdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    WebkitBackdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    // The same height as an md Input.
    height: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2px)`,
  },

  input: {
    boxSizing: 'border-box',
    flex: 1,
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
    fontFamily: 'inherit',
    lineHeight: lineHeight.none,
    color: colors.fgBase,
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderStyle: 'none',
    outlineWidth: 0,
    outlineStyle: 'none',
    appearance: 'none',
    textAlign: 'center',
    minWidth: '60px',
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },

  groupFocusVisible: {
    outline: { default: 'none', ':focus-within': '2px solid transparent' },
    outlineOffset: '2px',
    boxShadow: {
      default: null,
      ':focus-within': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

  button: {
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    color: colors.fgMuted,
    borderWidth: 0,
    borderStyle: 'none',
    outlineWidth: 0,
    outlineStyle: 'none',
    appearance: 'none',
    padding: 0,
    fontFamily: 'inherit',
    cursor: 'pointer',
    flexShrink: 0,
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
    ':focus-visible': {
      backgroundColor: colors.bgSubtle,
    },
  },
});
