import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight } from '@matixui/tokens/typography.stylex';

export const demo = stylex.create({
  frame: {
    display: 'flex',
    width: '100%',
    height: '600px',
    overflow: 'hidden',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.bgBase,
  },
  sidebar: {
    backgroundColor: colors.bgSubtle,
  },
  main: {
    flexGrow: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['2'],
    padding: spacing['6'],
    color: colors.fgMuted,
    fontSize: fontSize.sm,
  },
  title: {
    margin: 0,
    color: colors.fgBase,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
  },
  widths: {
    display: 'flex',
    gap: spacing['4'],
    width: '100%',
    height: '480px',
    overflowX: 'auto',
  },
  widthFrame: {
    display: 'flex',
    flexShrink: 0,
    height: '100%',
    overflow: 'hidden',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
  },
  logo: {
    display: 'grid',
    placeItems: 'center',
    width: '16px',
    height: '16px',
    borderRadius: radii.sm,
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    fontSize: '10px',
    fontWeight: fontWeight.bold,
  },
  team: {
    display: 'grid',
    placeItems: 'center',
    width: '16px',
    height: '16px',
    borderRadius: radii.sm,
    backgroundColor: colors.bgMuted,
    color: colors.fgBase,
    fontSize: '10px',
    fontWeight: fontWeight.semibold,
  },
});
