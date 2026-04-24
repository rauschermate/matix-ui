import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight } from '@matix/tokens/typography.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';

export const styles = stylex.create({
  root: {
    position: 'relative',
    width: '100%',
  },

  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },

  input: {
    display: 'block',
    width: '100%',
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    paddingInlineEnd: spacing['8'],
    fontSize: fontSize.base,
    fontFamily: 'inherit',
    color: colors.fgBase,
    backgroundColor: {
      default: colors.bgBase,
      ':hover': colors.bgSubtle,
      ':focus': colors.bgBase,
    },
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: {
      default: colors.border,
      ':hover': colors.borderFocus,
      ':focus': colors.borderFocus,
    },
    borderRadius: radii.md,
    outline: 'none',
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

  toggleButton: {
    position: 'absolute',
    insetInlineEnd: spacing['2.5'],
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: colors.fgMuted,
    background: 'none',
    border: 'none',
    padding: '0',
    cursor: 'pointer',
    width: '20px',
    height: '20px',
    outline: 'none',
    ':focus-visible': {
      outline: `2px solid ${String(colors.borderFocus)}`,
      outlineOffset: '2px',
      borderRadius: radii.sm,
    },
  },

  listbox: {
    position: 'absolute',
    insetBlockStart: 'calc(100% + 4px)',
    insetInlineStart: 0,
    insetInlineEnd: 0,
    backgroundColor: colors.bgBase,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
    boxShadow: shadows.md,
    padding: spacing['1'],
    maxHeight: '320px',
    overflowY: 'auto',
    zIndex: 50,
    margin: 0,
    listStyle: 'none',
  },

  option: {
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
  },

  optionHighlighted: {
    backgroundColor: colors.bgSubtle,
  },

  optionSelected: {
    fontWeight: fontWeight.medium,
    color: colors.accent,
  },

  optionDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },

  emptyMessage: {
    paddingBlock: spacing['3'],
    paddingInline: spacing['2.5'],
    fontSize: fontSize.sm,
    color: colors.fgMuted,
    textAlign: 'center',
  },
});
