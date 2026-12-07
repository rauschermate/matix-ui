import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  trigger: {
    gap: spacing['1.5'],
    fontVariantNumeric: 'tabular-nums',
  },

  // Only the overrun reads as text color: the warning color is too light for text.
  over: {
    color: colors.destructive,
  },

  ring: {
    flexShrink: 0,
    fill: 'none',
    strokeWidth: 2.5,
  },

  track: {
    stroke: colors.border,
  },

  arc: {
    stroke: colors.primary,
  },

  warning: {
    stroke: colors.warning,
  },

  destructive: {
    stroke: colors.destructive,
  },

  popup: {
    width: 'min(260px, calc(100vw - 16px))',
    padding: 0,
  },

  header: {
    display: 'grid',
    gap: spacing['2'],
    padding: spacing['3'],
  },

  summary: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing['2'],
  },

  percent: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.none,
    fontVariantNumeric: 'tabular-nums',
  },

  count: {
    fontSize: fontSize.xs,
    color: colors.fgMuted,
    fontVariantNumeric: 'tabular-nums',
  },

  body: {
    display: 'grid',
    gap: spacing['1.5'],
    margin: 0,
    paddingInline: spacing['3'],
    paddingBlock: spacing['2.5'],
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
    fontSize: fontSize.xs,
  },

  usage: {
    display: 'flex',
    alignItems: 'baseline',
    gap: spacing['3'],
  },

  label: {
    flexGrow: 1,
    minWidth: 0,
    color: colors.fgMuted,
    overflowWrap: 'anywhere',
  },

  value: {
    margin: 0,
    display: 'flex',
    gap: spacing['3'],
    fontVariantNumeric: 'tabular-nums',
  },

  cost: {
    minWidth: '4.5em',
    textAlign: 'end',
    color: colors.fgMuted,
  },

  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing['2'],
    paddingInline: spacing['3'],
    paddingBlock: spacing['2.5'],
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
    fontSize: fontSize.xs,
    fontVariantNumeric: 'tabular-nums',
  },
});
