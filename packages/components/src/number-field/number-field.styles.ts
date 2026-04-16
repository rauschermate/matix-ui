import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'inline-flex',
    flexDirection: 'column',
    gap: spacing['1'],
    width: '100%',
  },

  group: {
    display: 'flex',
    alignItems: 'stretch',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: {
      default: colors.border,
      ':focus-within': colors.borderFocus,
      ':hover': colors.borderFocus,
    },
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.bgBase,
    height: spacing['9'],
  },

  input: {
    flex: 1,
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
    fontFamily: 'inherit',
    color: colors.fgBase,
    backgroundColor: 'transparent',
    border: 'none',
    outline: 'none',
    textAlign: 'center',
    minWidth: '60px',
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
    ':focus-visible': {
      outline: 'none',
    },
  },

  groupFocusVisible: {
    boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
  },

  button: {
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
    border: 'none',
    cursor: 'pointer',
    outline: 'none',
    flexShrink: 0,
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
    ':focus-visible': {
      backgroundColor: colors.bgSubtle,
    },
  },

  decrementButton: {
    borderInlineEndWidth: '1px',
    borderInlineEndStyle: 'solid',
    borderInlineEndColor: colors.border,
  },

  incrementButton: {
    borderInlineStartWidth: '1px',
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors.border,
  },
});
