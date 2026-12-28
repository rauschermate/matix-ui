import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

// Table.Head and Table.Header read these, so one prop on Table restyles every header.
const HEAD_BG = '--mtx-table-head-bg';
const HEADER_COLOR = '--mtx-table-header-color';
const HEADER_SIZE = '--mtx-table-header-size';
const HEADER_CASE = '--mtx-table-header-case';
const HEADER_TRACKING = '--mtx-table-header-tracking';
// Table.Header and Table.Cell read these, so `size` on Table sets every cell's padding.
const CELL_PADDING_BLOCK = '--mtx-table-cell-padding-block';
const CELL_PADDING_INLINE = '--mtx-table-cell-padding-inline';
const HEADER_PADDING_BLOCK = '--mtx-table-header-padding-block';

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
    backgroundColor: {
      default: surface.bg,
      [stylex.when.ancestor('[data-surface]')]:
        `var(${hooks.panelBgNested}, ${String(surface.bg)})`,
    },
    backgroundImage: {
      default: surface.bg,
      [stylex.when.ancestor('[data-surface]')]:
        `var(${hooks.panelBgNested}, ${String(surface.bg)})`,
    },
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
    borderRadius: radii.lg,
  },

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'start',
    fontFamily: 'inherit',
    fontSize: fontSize.sm,
  },

  tableSm: {
    [CELL_PADDING_BLOCK]: spacing['1.5'],
    [CELL_PADDING_INLINE]: spacing['3'],
    [HEADER_PADDING_BLOCK]: spacing['1.5'],
  },

  thead: {
    backgroundColor: `var(${HEAD_BG}, transparent)`,
  },

  th: {
    paddingBlock: `var(${HEADER_PADDING_BLOCK}, ${String(spacing['2.5'])})`,
    paddingInline: `var(${CELL_PADDING_INLINE}, ${String(spacing['4'])})`,
    textAlign: 'start',
    fontWeight: fontWeight.semibold,
    fontSize: `var(${HEADER_SIZE}, ${String(fontSize.sm)})`,
    color: `var(${HEADER_COLOR}, ${String(colors.fgBase)})`,
    textTransform: `var(${HEADER_CASE}, none)`,
    letterSpacing: `var(${HEADER_TRACKING}, normal)`,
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
    paddingBlock: `var(${CELL_PADDING_BLOCK}, ${String(spacing['3'])})`,
    paddingInline: `var(${CELL_PADDING_INLINE}, ${String(spacing['4'])})`,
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
