import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, fontWeight } from '@matixui/tokens/typography.stylex';

// Tighter than a Card, so a plan sits in a chat thread. The steps line up
// with the header text.
const PAD_INLINE = spacing['5'];

export const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    minWidth: 0,
  },

  // Two explicit columns, so the progress can span the width under the trigger.
  header: {
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    paddingBlock: spacing['4'],
    paddingInline: PAD_INLINE,
  },

  title: {
    fontSize: fontSize.base,
  },

  // The chevron sits on the line of the title, and its glyph lines up with the edge.
  trigger: {
    gridColumn: '2',
    gridRow: '1 / span 2',
    alignSelf: 'start',
    justifySelf: 'end',
    marginBlockStart: `calc(-1 * ${String(spacing['1'])})`,
    marginInlineEnd: `calc(-1 * ${String(spacing['1.5'])})`,
  },

  chevron: {
    height: 'auto',
    fontSize: spacing['4'],
  },

  progress: {
    gridColumn: '1 / -1',
    marginBlockStart: spacing['2'],
  },

  progressText: {
    fontWeight: fontWeight.normal,
    fontVariantNumeric: 'tabular-nums',
    color: colors.fgMuted,
  },

  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['2'],
    paddingInline: PAD_INLINE,
    paddingBlockEnd: spacing['4'],
  },

  footer: {
    paddingBlock: spacing['3'],
    paddingInline: PAD_INLINE,
  },
});
