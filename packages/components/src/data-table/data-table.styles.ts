import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { fontSize } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['2'],
  },

  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing['2'],
  },

  pagination: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing['2'],
    paddingBlock: spacing['2'],
  },

  paginationInfo: {
    fontSize: fontSize.sm,
    color: colors.fgMuted,
  },

  paginationControls: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['1'],
  },

  sortButton: {
    display: 'inline-flex',
    alignItems: 'center',
    width: '100%',
    padding: 0,
    margin: 0,
    borderStyle: 'none',
    backgroundColor: 'transparent',
    fontFamily: 'inherit',
    fontSize: 'inherit',
    fontWeight: 'inherit',
    letterSpacing: 'inherit',
    textTransform: 'inherit',
    color: 'inherit',
    textAlign: 'inherit',
    cursor: 'pointer',
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

  sortIcon: {
    fontSize: '14px',
    display: 'inline-flex',
    marginInlineStart: spacing['1'],
    color: colors.fgMuted,
    width: '14px',
    height: '14px',
    verticalAlign: 'middle',
  },

  alignCenter: { textAlign: 'center' },
  alignEnd: { textAlign: 'end' },
  sortCenter: { justifyContent: 'center' },
  sortEnd: { justifyContent: 'flex-end' },

  empty: {
    textAlign: 'center',
    color: colors.fgMuted,
    paddingBlock: spacing['6'],
  },
});
