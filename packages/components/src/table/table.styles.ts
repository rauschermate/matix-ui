import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  wrapper: {
    width: '100%',
    overflowX: 'auto',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
  },

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'start',
    fontFamily: 'inherit',
    fontSize: fontSize.sm,
  },

  thead: {
    backgroundColor: colors.bgSubtle,
  },

  th: {
    paddingBlock: spacing['2.5'],
    paddingInline: spacing['4'],
    textAlign: 'start',
    fontWeight: fontWeight.medium,
    fontSize: fontSize.xs,
    color: colors.fgMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    lineHeight: lineHeight.tight,
    whiteSpace: 'nowrap',
    borderBlockEndWidth: '1px',
    borderBlockEndStyle: 'solid',
    borderBlockEndColor: colors.border,
  },

  thSortable: {
    cursor: 'pointer',
    userSelect: 'none',
    ':hover': {
      color: colors.fgBase,
    },
  },

  tbody: {},

  tr: {
    borderBlockEndWidth: '1px',
    borderBlockEndStyle: 'solid',
    borderBlockEndColor: colors.border,
    ':last-child': {
      borderBlockEndWidth: '0',
    },
  },

  trHoverable: {
    ':hover': {
      backgroundColor: `color-mix(in srgb, ${String(colors.fgBase)} 3%, transparent)`,
    },
  },

  trSelected: {
    backgroundColor: {
      default: `color-mix(in srgb, ${String(colors.primary)} 4%, transparent)`,
    },
  },

  td: {
    paddingBlock: spacing['3'],
    paddingInline: spacing['4'],
    color: colors.fgBase,
    lineHeight: lineHeight.normal,
    verticalAlign: 'middle',
  },

  tfoot: {
    backgroundColor: colors.bgSubtle,
    borderBlockStartWidth: '1px',
    borderBlockStartStyle: 'solid',
    borderBlockStartColor: colors.border,
  },

  caption: {
    paddingBlock: spacing['3'],
    paddingInline: spacing['4'],
    fontSize: fontSize.sm,
    color: colors.fgMuted,
    textAlign: 'start',
    captionSide: 'bottom',
  },
});
