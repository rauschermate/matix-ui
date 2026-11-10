import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  calendarBare: {
    borderWidth: 0,
    padding: 0,
  },

  trigger: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing['2'],
    width: '100%',
    minWidth: '200px',
    height: '36px',
    paddingBlock: 0,
    paddingInline: spacing['3'],
    fontSize: fontSize.sm,
    fontWeight: fontWeight.normal,
    color: colors.fgBase,
    backgroundColor: {
      default: colors.bgBase,
      ':hover': colors.bgSubtle,
    },
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.md,
    cursor: 'pointer',
    outline: 'none',
    textAlign: 'start',
    transitionProperty: 'background-color, border-color, box-shadow',
    transitionDuration: '100ms',
    transitionTimingFunction: 'ease',
    ':focus-visible': {
      borderColor: colors.borderFocus,
      boxShadow: `0 0 0 2px ${String(colors.borderFocus)}`,
    },
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },

  placeholder: {
    color: colors.fgMuted,
  },

  icon: {
    width: '14px',
    height: '14px',
    color: colors.fgMuted,
    flexShrink: 0,
  },
});
