import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontFamily } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  // The look of inline Code. An inline box, so the padding and the border do
  // not make the line taller, and a long path wraps with its chip.
  file: {
    display: 'inline',
    paddingBlock: '1px',
    paddingInline: spacing['1'],
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.sm,
    backgroundColor: colors.bgSubtle,
    boxDecorationBreak: 'clone',
    WebkitBoxDecorationBreak: 'clone',
  },

  fileIcon: {
    display: 'inline-block',
    marginInlineEnd: spacing['1'],
    verticalAlign: '-0.125em',
    color: colors.fgMuted,
  },

  // The explicit color and background keep page styles for `code` out, so the
  // name takes the status color of the line. The chip background covers the
  // shimmer of a running line, so the name keeps a solid text fill.
  fileName: {
    fontFamily: fontFamily.mono,
    fontSize: '0.875em',
    color: 'inherit',
    WebkitTextFillColor: 'currentColor',
    backgroundColor: 'transparent',
    overflowWrap: 'anywhere',
  },
});
