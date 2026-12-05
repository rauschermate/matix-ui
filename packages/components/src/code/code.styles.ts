import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontFamily, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  // Inline code
  inline: {
    display: 'inline',
    fontFamily: fontFamily.mono,
    fontWeight: fontWeight.normal,
    color: colors.fgSubtle,
    backgroundColor: colors.bgSubtle,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingBlock: '1px',
    paddingInline: spacing['1'],
    wordBreak: 'break-all',
  },

  // Inline sizes — relative to surrounding text so they scale with prose
  inlineSm: { fontSize: '0.75em' },
  inlineMd: { fontSize: '0.875em' },
  inlineLg: { fontSize: '1em' },

  // Block code (pre > code)
  block: {
    display: 'block',
    fontFamily: fontFamily.mono,
    fontWeight: fontWeight.normal,
    color: colors.fgBase,
    lineHeight: lineHeight.relaxed,
    // Wrap at spaces first, and break a long token (a URL, a hash) only when it must.
    overflowWrap: 'anywhere',
    whiteSpace: 'pre-wrap',
  },

  // Block sizes — absolute via the type scale
  blockSm: { fontSize: fontSize.xs },
  blockMd: { fontSize: fontSize.sm },
  blockLg: { fontSize: fontSize.base },

  // Pre wrapper for block code
  pre: {
    display: 'block',
    backgroundColor: colors.bgSubtle,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing['4'],
    overflowX: 'auto',
    margin: 0,
  },
});
