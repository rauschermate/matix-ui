import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontFamily, fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    minWidth: 0,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
  },

  // Relative, as inline Code is, so the name sits on the line of the state text.
  // The explicit color and background keep page styles for `code` out, so the
  // name takes the status color of the title.
  name: {
    fontFamily: fontFamily.mono,
    fontSize: '0.875em',
    fontWeight: fontWeight.medium,
    color: 'inherit',
    backgroundColor: 'transparent',
  },

  // The title color reaches the state text, so an error reads as one line.
  stateText: {
    marginInlineStart: spacing['2'],
    fontWeight: fontWeight.normal,
  },

  content: {
    gap: spacing['3'],
  },

  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['1'],
    minWidth: 0,
  },

  label: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.normal,
    color: colors.fgMuted,
  },

  // The look of AlertBanner `error`, so a failed call reads as one.
  error: {
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.destructive,
    borderRadius: radii.lg,
    backgroundColor: colors.destructiveBg,
    color: colors.fgBase,
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },
});
