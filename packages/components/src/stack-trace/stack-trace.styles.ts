import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontFamily, fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

const ACTION = spacing['6'];
// A button has its own font metrics, so its 1lh differs from the header line.
const HEADER_LINE = `calc(${String(fontSize.sm)} * ${String(lineHeight.normal)})`;

export const styles = stylex.create({
  // The copy button sits next to the header, not in it: a button in a button is not valid.
  root: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    alignItems: 'start',
    columnGap: spacing['2'],
    minWidth: 0,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
  },

  header: {
    gridColumn: '1',
    gridRow: '1',
  },

  panel: {
    gridColumn: '1 / -1',
  },

  error: {
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },

  type: {
    fontWeight: fontWeight.semibold,
  },

  // The negative margin centers the button on the first line of the header.
  copyButton: {
    gridColumn: '2',
    gridRow: '1',
    width: ACTION,
    height: ACTION,
    marginBlock: `calc((${HEADER_LINE} - ${String(ACTION)}) / 2)`,
    fontSize: spacing['3.5'],
  },

  frames: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    margin: 0,
    padding: 0,
    listStyle: 'none',
    minWidth: 0,
  },

  frame: {
    minWidth: 0,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.relaxed,
    color: colors.fgBase,
    overflowWrap: 'anywhere',
  },

  raw: {
    color: colors.fgMuted,
    whiteSpace: 'pre-wrap',
  },

  internal: {
    color: colors.fgMuted,
  },

  muted: {
    color: colors.fgMuted,
  },

  fn: {
    fontWeight: fontWeight.medium,
  },

  // A text button: it keeps the frame text, and an underline shows that it acts.
  link: {
    display: 'inline',
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderRadius: radii.sm,
    backgroundColor: 'transparent',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'start',
    cursor: 'pointer',
    textDecorationLine: { default: 'underline', ':hover': 'underline' },
    textDecorationStyle: { default: 'dotted', ':hover': 'solid' },
    textUnderlineOffset: '2px',
    overflowWrap: 'anywhere',
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '2px',
  },

  run: {
    userSelect: 'none',
  },
});
