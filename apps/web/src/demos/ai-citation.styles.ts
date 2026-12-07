import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  prose: {
    margin: 0,
    maxWidth: 560,
    fontSize: fontSize.base,
    lineHeight: lineHeight.relaxed,
    color: colors.fgBase,
  },
  cardTitle: {
    margin: 0,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  cardText: {
    marginBlock: spacing['1'],
    marginInline: 0,
    color: colors.fgMuted,
  },
  cardMeta: {
    margin: 0,
    fontSize: fontSize.xs,
    color: colors.fgMuted,
  },
  row: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing['6'],
  },
  stack: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing['2'],
  },
  frame: {
    width: '100%',
    maxWidth: 600,
  },
});
