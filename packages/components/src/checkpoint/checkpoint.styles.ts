import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, lineHeight } from '@matixui/tokens/typography.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    alignItems: 'center',
    // The ghost button pads its own text, so the gaps stay small.
    gap: spacing['1'],
    minWidth: 0,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgMuted,
  },

  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: spacing['4'],
    height: spacing['4'],
    fontSize: spacing['4'],
  },

  // The stroke rule of the shared icons, inlined. See FileTree.
  glyph: {
    width: '1em',
    height: '1em',
    strokeWidth: `var(${hooks.iconStrokeWidth}, 1.75)`,
  },

  trigger: {
    flexShrink: 0,
    color: colors.fgMuted,
  },

  label: {
    flexShrink: 0,
    marginInlineStart: spacing['1'],
    fontSize: fontSize.xs,
    whiteSpace: 'nowrap',
  },

  line: {
    marginInlineStart: spacing['2'],
    flexGrow: 1,
    flexBasis: 0,
    width: 'auto',
    minWidth: spacing['4'],
  },
});
