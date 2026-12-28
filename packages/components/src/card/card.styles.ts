import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { shadows } from '@matixui/tokens/shadows.stylex';
import { surface } from '@matixui/tokens/surface.stylex';

const HC = '@media (forced-colors: active)';

export const styles = stylex.create({
  root: {
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: {
      default: surface.blur,
      [stylex.when.ancestor('[data-surface]')]: 'none',
    },
    WebkitBackdropFilter: {
      default: surface.blur,
      [stylex.when.ancestor('[data-surface]')]: 'none',
    },
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.xl,
    boxShadow: surface.shadow,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },

  // Variants
  // Forced colors removes shadows, so the border comes back there.
  elevated: {
    boxShadow: shadows.sm,
    borderWidth: { default: '0', [HC]: '1px' },
  },

  ghost: {
    borderWidth: '0',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    backdropFilter: 'none',
    WebkitBackdropFilter: 'none',
    boxShadow: 'none',
  },

  // Padding variants
  padded: {
    // Applied to sub-sections — root has no padding for flexibility
  },

  // A one-column grid. Card.Action places itself in a second, implicit column,
  // so a header without an action keeps the full width.
  header: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    alignItems: 'start',
    columnGap: spacing['4'],
    rowGap: spacing['1'],
    paddingBlock: spacing['5'],
    paddingInline: spacing['6'],
  },

  headerDivider: {
    borderBlockEndWidth: '1px',
    borderBlockEndStyle: 'solid',
    borderBlockEndColor: colors.border,
  },

  body: {
    flex: 1,
    paddingBlock: spacing['5'],
    paddingInline: spacing['6'],
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    color: colors.fgSubtle,
  },

  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing['2'],
    paddingBlock: spacing['4'],
    paddingInline: spacing['6'],
  },

  footerDivider: {
    borderBlockStartWidth: '1px',
    borderBlockStartStyle: 'solid',
    borderBlockStartColor: colors.border,
  },

  action: {
    gridColumn: '2',
    gridRow: '1 / span 2',
    alignSelf: 'start',
    justifySelf: 'end',
    display: 'flex',
    alignItems: 'center',
    gap: spacing['2'],
  },

  title: {
    margin: 0,
    overflowWrap: 'anywhere',
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.tight,
    color: colors.fgBase,
  },

  description: {
    margin: 0,
    overflowWrap: 'anywhere',
    fontSize: fontSize.sm,
    color: colors.fgMuted,
    lineHeight: lineHeight.normal,
  },
});
