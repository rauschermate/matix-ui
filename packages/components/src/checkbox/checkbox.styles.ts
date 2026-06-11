import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['2'],
    cursor: 'pointer',
    userSelect: 'none',
    ':is([data-disabled])': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },

  checkbox: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '16px',
    height: '16px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: {
      default: colors.border,
    },
    borderRadius: radii.sm,
    backgroundColor: {
      default: colors.bgBase,
    },
    flexShrink: 0,
    outline: 'none',
  },

  checkboxChecked: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },

  checkboxIndeterminate: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },

  checkboxFocusVisible: {
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

  indicator: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: colors.accentFg,
    width: '10px',
    height: '10px',
  },

  label: {
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
  },
});
