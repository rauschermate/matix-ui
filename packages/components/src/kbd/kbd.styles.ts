import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontFamily, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBlock: spacing['0.5'],
    paddingInline: spacing['1.5'],
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.none,
    color: colors.fgSubtle,
    backgroundColor: colors.bgSubtle,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.sm,
    whiteSpace: 'nowrap',
  },

  group: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['1'],
  },

  separator: {
    color: colors.fgMuted,
    fontSize: fontSize.xs,
    userSelect: 'none',
  },

  label: {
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
