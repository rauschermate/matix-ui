import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

const HC = '@media (forced-colors: active)';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['3'],
    minWidth: 0,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
  },

  header: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing['2'],
    minWidth: 0,
  },

  summary: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing['3'],
    rowGap: spacing['1'],
    fontWeight: fontWeight.medium,
  },

  count: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['1.5'],
    fontVariantNumeric: 'tabular-nums',
  },

  passed: { color: colors.success },
  failed: { color: colors.destructive },
  skipped: { color: colors.fgMuted },
  // A count of 0 is not news, so it does not take the color of its kind.
  zero: { color: colors.fgMuted, fontWeight: fontWeight.normal },

  duration: {
    color: colors.fgMuted,
    fontVariantNumeric: 'tabular-nums',
  },

  // The look of the Progress track, so a theme styles both.
  track: {
    display: 'flex',
    gap: '2px',
    height: '6px',
    width: '100%',
    backgroundColor: `var(${hooks.progressBg}, ${String(colors.bgMuted)})`,
    backgroundImage: `var(${hooks.progressImage}, none)`,
    boxShadow: `var(${hooks.progressShadow}, none)`,
    borderRadius: radii.full,
    overflow: 'hidden',
    outline: { default: null, [HC]: '1px solid' },
  },

  segment: (grow: number) => ({
    flexGrow: grow,
    flexBasis: 0,
    minWidth: '2px',
  }),

  passedBar: { backgroundColor: colors.success },
  failedBar: { backgroundColor: colors.destructive },
  skippedBar: { backgroundColor: colors.fgMuted },

  content: {
    gap: spacing['2'],
  },

  testDuration: {
    marginInlineStart: spacing['2'],
    color: colors.fgMuted,
    fontVariantNumeric: 'tabular-nums',
  },

  message: {
    color: colors.destructive,
  },

  stack: {
    color: colors.fgMuted,
  },
});
