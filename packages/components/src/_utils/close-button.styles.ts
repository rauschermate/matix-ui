import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';

/** The corner Close button of Dialog, AlertDialog, and Drawer. */
export const closeButtonStyles = stylex.create({
  root: {
    position: 'absolute',
    top: spacing['4'],
    insetInlineEnd: spacing['4'],
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    padding: 0,
    borderRadius: radii.md,
    cursor: 'pointer',
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    color: colors.fgMuted,
    borderWidth: 0,
    borderStyle: 'none',
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },
});
