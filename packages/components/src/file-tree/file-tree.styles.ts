import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontFamily, fontSize, lineHeight } from '@matixui/tokens/typography.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';

// `:dir(rtl)` does not survive consumer CSS tooling. See Breadcrumb.
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';
const FORCED = '@media (forced-colors: active)';

const ROW = spacing['7'];
const PAD = spacing['1.5'];
const CHEVRON = spacing['4'];
const GAP = spacing['1.5'];
// One level moves a row by the chevron and its gap, so a child chevron sits
// under the icon of its parent.
const INDENT = `(${String(CHEVRON)} + ${String(GAP)})`;

export const styles = stylex.create({
  root: {
    margin: 0,
    padding: 0,
    listStyle: 'none',
    minWidth: 0,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
  },

  // A folder holds its group, so a ring around the item would circle the
  // children too. The ring is a layer the height of one row.
  item: {
    position: 'relative',
    margin: 0,
    padding: 0,
    listStyle: 'none',
    outline: 'none',
    '::before': {
      content: '""',
      position: 'absolute',
      insetInline: 0,
      top: 0,
      height: ROW,
      borderRadius: radii.sm,
      pointerEvents: 'none',
      boxShadow: {
        default: null,
        ':focus-visible': `inset 0 0 0 2px ${String(colors.borderFocus)}`,
      },
      outline: { default: 'none', ':focus-visible': '2px solid transparent' },
      outlineOffset: '-2px',
    },
  },

  row: {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    gap: GAP,
    height: ROW,
    minWidth: 0,
    paddingInlineEnd: spacing['2'],
    borderRadius: radii.sm,
    cursor: 'pointer',
    userSelect: 'none',
    backgroundColor: { default: 'transparent', ':hover': colors.bgSubtle },
  },

  indent: (level: number) => ({
    paddingInlineStart: `calc(${level - 1} * ${INDENT} + ${String(PAD)})`,
  }),

  selected: {
    backgroundColor: {
      default: colors.bgMuted,
      ':hover': colors.bgMuted,
      [FORCED]: 'Highlight',
    },
    color: { default: null, [FORCED]: 'HighlightText' },
  },

  chevron: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: CHEVRON,
    fontSize: spacing['3.5'],
    color: colors.fgMuted,
  },

  // The glyph points down. A closed folder turns it to the inline end.
  closed: {
    transform: { default: 'rotate(-90deg)', [RTL]: 'rotate(90deg)' },
  },

  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: spacing['4'],
    height: spacing['4'],
    fontSize: spacing['4'],
    color: colors.fgMuted,
  },

  // The stroke rule of the shared icons, inlined: an import of it alone moves
  // it to its own chunk, and every icon user then loads one more file.
  glyph: {
    width: '1em',
    height: '1em',
    strokeWidth: `var(${hooks.iconStrokeWidth}, 1.75)`,
  },

  name: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  actions: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['1'],
    flexShrink: 0,
    marginInlineStart: 'auto',
    paddingInlineStart: spacing['2'],
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    color: colors.fgMuted,
  },

  group: {
    position: 'relative',
    margin: 0,
    padding: 0,
    listStyle: 'none',
  },

  // The guide line runs under the center of the parent chevron.
  guide: (level: number) => ({
    '::before': {
      content: '""',
      position: 'absolute',
      insetBlock: 0,
      insetInlineStart: `calc(${level - 1} * ${INDENT} + ${String(PAD)} + ${String(CHEVRON)} / 2 - 0.5px)`,
      width: '1px',
      backgroundColor: colors.border,
      pointerEvents: 'none',
    },
  }),
});
