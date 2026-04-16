import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize } from '@matix/tokens/typography.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';

export const styles = stylex.create({
  trigger: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing['2'],
    width: '100%',
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
    fontFamily: 'inherit',
    fontWeight: 400,
    color: colors.fgBase,
    backgroundColor: {
      default: colors.bgBase,
      ':hover': colors.bgSubtle,
    },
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
    minHeight: spacing['9'],
    boxSizing: 'border-box',
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },

  triggerFocusVisible: {
    boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
  },

  triggerOpen: {
    borderColor: colors.borderFocus,
  },

  triggerPlaceholder: {
    color: colors.fgMuted,
  },

  icon: {
    color: colors.fgMuted,
    flexShrink: 0,
    width: '16px',
    height: '16px',
  },

  positioner: {
    zIndex: 50,
  },

  popup: {
    backgroundColor: colors.bgBase,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
    boxShadow: shadows.md,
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
    outline: 'none',
    backgroundColor: {
      default: 'transparent',
    },
    ':focus': {
      backgroundColor: colors.bgSubtle,
    },
  },

  itemHighlighted: {
    backgroundColor: colors.bgSubtle,
  },

  itemSelected: {
    fontWeight: 500,
    color: colors.accent,
  },

  itemDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },

  itemIndicator: {
    marginInlineStart: 'auto',
    color: colors.accent,
    width: '14px',
    height: '14px',
  },

  groupLabel: {
    paddingBlock: spacing['1'],
    paddingInline: spacing['2.5'],
    fontSize: fontSize.xs,
    fontWeight: 600,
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
