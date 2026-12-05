import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['3'],
    paddingBlock: spacing['3'],
    paddingInline: spacing['4'],
    borderRadius: radii.lg,
    borderWidth: '1px',
    borderStyle: 'solid',
    width: '100%',
    boxSizing: 'border-box',
  },

  info: {
    backgroundColor: colors.infoBg,
    borderColor: colors.info,
    color: colors.fgBase,
  },

  warning: {
    backgroundColor: colors.warningBg,
    borderColor: colors.warning,
    color: colors.fgBase,
  },

  error: {
    backgroundColor: colors.destructiveBg,
    borderColor: colors.destructive,
    color: colors.fgBase,
  },

  success: {
    backgroundColor: colors.successBg,
    borderColor: colors.success,
    color: colors.fgBase,
  },

  iconWrapper: {
    fontSize: '16px',
    // A flex box keeps the SVG off the text baseline, which pushes it down.
    display: 'flex',
    flexShrink: 0,
    width: '16px',
    height: '16px',
  },

  iconInfo: { color: colors.info },
  iconWarning: { color: colors.warning },
  iconError: { color: colors.destructive },
  iconSuccess: { color: colors.success },

  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    minWidth: 0,
    overflowWrap: 'anywhere',
  },

  title: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.snug,
    color: colors.fgBase,
  },

  description: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgSubtle,
  },

  srLabel: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: '0px',
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    borderWidth: 0,
  },
});
