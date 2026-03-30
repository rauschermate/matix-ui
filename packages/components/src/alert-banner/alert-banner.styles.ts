import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: spacing['3'],
    paddingBlock: spacing['3'],
    paddingInline: spacing['4'],
    borderRadius: radii.lg,
    borderWidth: '1px',
    borderStyle: 'solid',
    width: '100%',
    boxSizing: 'border-box',
  },

  info: {
    backgroundColor: {
      default: 'color-mix(in srgb, #3b82f6 8%, transparent)',
    },
    borderColor: {
      default: 'color-mix(in srgb, #3b82f6 30%, transparent)',
    },
    color: colors.fgBase,
  },

  warning: {
    backgroundColor: {
      default: 'color-mix(in srgb, #f59e0b 8%, transparent)',
    },
    borderColor: {
      default: 'color-mix(in srgb, #f59e0b 30%, transparent)',
    },
    color: colors.fgBase,
  },

  error: {
    backgroundColor: {
      default: 'color-mix(in srgb, #ef4444 8%, transparent)',
    },
    borderColor: {
      default: 'color-mix(in srgb, #ef4444 30%, transparent)',
    },
    color: colors.fgBase,
  },

  success: {
    backgroundColor: {
      default: 'color-mix(in srgb, #22c55e 8%, transparent)',
    },
    borderColor: {
      default: 'color-mix(in srgb, #22c55e 30%, transparent)',
    },
    color: colors.fgBase,
  },

  iconWrapper: {
    flexShrink: 0,
    width: '18px',
    height: '18px',
    marginBlockStart: '1px',
  },

  iconInfo: { color: colors.info },
  iconWarning: { color: colors.warning },
  iconError: { color: colors.destructive },
  iconSuccess: { color: colors.success },

  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    minWidth: 0,
  },

  title: {
    fontSize: fontSize.sm,
    fontWeight: 600,
    lineHeight: '1.4',
    color: colors.fgBase,
  },

  description: {
    fontSize: fontSize.sm,
    lineHeight: '1.5',
    color: colors.fgSubtle,
  },
});
