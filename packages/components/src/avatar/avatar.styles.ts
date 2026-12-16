import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

const HC = '@media (forced-colors: active)';

export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    verticalAlign: 'middle',
    userSelect: 'none',
    borderRadius: radii.full,
    overflow: 'hidden',
    flexShrink: 0,
    // Forced colors drops the fallback fill, so the circle needs an edge.
    outline: { default: null, [HC]: '1px solid' },
    outlineOffset: '-1px',
  },

  // ── Sizes ──
  // No type token sits below xs, so the two dense sizes scale it down.
  '2xs': {
    width: spacing['4'],
    height: spacing['4'],
    fontSize: `calc(${String(fontSize.xs)} * 0.625)`,
  },
  xs: {
    width: spacing['5'],
    height: spacing['5'],
    fontSize: `calc(${String(fontSize.xs)} * 0.75)`,
  },
  sm: { width: spacing['8'], height: spacing['8'], fontSize: fontSize.xs },
  md: { width: spacing['10'], height: spacing['10'], fontSize: fontSize.base },
  lg: { width: spacing['12'], height: spacing['12'], fontSize: fontSize.lg },

  image: {
    position: 'relative',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: 'inherit',
  },

  fallback: {
    position: 'absolute',
    inset: '0px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgInverse,
    color: colors.fgInverse,
    fontFamily: 'inherit',
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.none,
    borderRadius: 'inherit',
  },
});
