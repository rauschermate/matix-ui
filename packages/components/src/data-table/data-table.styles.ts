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

  sortIcon: {
    display: 'inline-flex',
    marginInlineStart: spacing['1'],
    color: colors.fgMuted,
    width: '14px',
    height: '14px',
    verticalAlign: 'middle',
  },
});
