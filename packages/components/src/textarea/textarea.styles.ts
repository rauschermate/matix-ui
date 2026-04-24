import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  base: {
    display: 'block',
    width: '100%',
    fontFamily: 'inherit',
    fontWeight: fontWeight.normal,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    backgroundColor: {
      default: colors.bgBase,
      ':hover': colors.bgSubtle,
      ':focus': colors.bgBase,
    },
    color: colors.fgBase,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: {
      default: colors.border,
      ':hover': colors.borderFocus,
      ':focus': colors.borderFocus,
    },
    borderRadius: radii.md,
    outline: 'none',
    appearance: 'none',
    boxSizing: 'border-box',
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    resize: 'vertical',
    minHeight: '80px',
    '::placeholder': {
      color: colors.fgMuted,
    },
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
      backgroundColor: colors.bgSubtle,
    },
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

  autoResize: {
    resize: 'none',
    overflow: 'hidden',
    fieldSizing: 'content' as never, // CSS field-sizing: content for auto-grow
  },

  invalid: {
    borderColor: {
      default: colors.destructive,
      ':focus': colors.destructive,
      ':hover': colors.destructive,
    },
  },
});
