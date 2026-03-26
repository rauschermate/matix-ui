import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/index.stylex';
import { spacing, radii, fontSize, fontFamily, fontWeight } from '@matix/tokens/index.stylex';
import { shadows } from '@matix/tokens/index.stylex';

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
    lineHeight: '1',
    color: colors.fgSubtle,
    backgroundColor: colors.bgSubtle,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.sm,
    boxShadow: shadows.xs,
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
});
