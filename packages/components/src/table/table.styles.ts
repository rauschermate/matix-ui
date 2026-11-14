import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { surface } from '@matix/tokens/surface.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

// Table.Head and Table.Header read these, so one prop on Table restyles every header.
const HEAD_BG = '--mtx-table-head-bg';
const HEADER_COLOR = '--mtx-table-header-color';
const HEADER_SIZE = '--mtx-table-header-size';
const HEADER_CASE = '--mtx-table-header-case';
const HEADER_TRACKING = '--mtx-table-header-tracking';

export const styles = stylex.create({
  // `position: relative` makes the scroll container the containing block of
  // absolutely positioned content, such as VisuallyHidden. Without it, that
  // content escapes the overflow clip and widens the page.
  scroll: {
    position: 'relative',
    boxSizing: 'border-box',
    width: '100%',
    overflowX: 'auto',
  },

  contained: {
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.lg,
  },

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'start',
    fontFamily: 'inherit',
    fontSize: fontSize.sm,
  },

  plainHeaders: {
    [HEAD_BG]: 'transparent',
    [HEADER_COLOR]: colors.fgBase,
    [HEADER_SIZE]: fontSize.sm,
    [HEADER_CASE]: 'none',
    [HEADER_TRACKING]: 'normal',
  },

  thead: {
    backgroundColor: `var(${HEAD_BG}, ${String(colors.bgSubtle)})`,
  },

  th: {
    paddingBlock: spacing['2.5'],
    paddingInline: spacing['4'],
    textAlign: 'start',
    fontWeight: fontWeight.medium,
    fontSize: `var(${HEADER_SIZE}, ${String(fontSize.xs)})`,
    color: `var(${HEADER_COLOR}, ${String(colors.fgMuted)})`,
    textTransform: `var(${HEADER_CASE}, uppercase)`,
    letterSpacing: `var(${HEADER_TRACKING}, 0.05em)`,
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

  // A drag that sweeps rows would otherwise paint a text selection across
  // every cell it crosses.
  tableSelectable: {
    userSelect: 'none',
  },

  trSelectable: {
    cursor: 'default',
    outlineStyle: 'none',
    // The row owns the focus ring because it is the grid's focusable unit;
    // `:focus-visible` keeps it off pointer presses.
    ':focus-visible': {
      outlineWidth: '2px',
      outlineStyle: 'solid',
      outlineColor: colors.primary,
      outlineOffset: '-2px',
    },
  },

  td: {
    paddingBlock: spacing['3'],
    paddingInline: spacing['4'],
    textAlign: 'start',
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
