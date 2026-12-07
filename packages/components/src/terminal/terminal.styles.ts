import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontFamily, fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
const ACTION = spacing['6'];

const blink = stylex.keyframes({
  '50%': { opacity: 0 },
});

export const styles = stylex.create({
  // The actions sit next to the header, not in it: a button in a button is not valid.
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

  // The look of the Tool name, so the command takes the status color of the title.
  title: {
    fontFamily: fontFamily.mono,
    fontSize: '0.875em',
    fontWeight: fontWeight.medium,
    color: 'inherit',
    backgroundColor: 'transparent',
  },

  prompt: {
    marginInlineEnd: '1ch',
    color: colors.fgMuted,
    userSelect: 'none',
  },

  status: {
    marginInlineStart: spacing['2'],
    fontWeight: fontWeight.normal,
  },

  // The negative margin centers the button on the first line of the header.
  actions: {
    gridColumn: '2',
    gridRow: '1',
    display: 'flex',
    alignItems: 'center',
    gap: spacing['1'],
    marginBlock: `calc((1lh - ${String(ACTION)}) / 2)`,
  },

  copyButton: {
    width: ACTION,
    height: ACTION,
    fontSize: spacing['3.5'],
  },

  panel: {
    gridColumn: '1 / -1',
  },

  // A reversed column starts the scroll at the end and keeps it there while
  // lines arrive. If the reader scrolls up, scroll anchoring holds the view.
  follow: {
    display: 'flex',
    flexDirection: 'column-reverse',
  },

  // A blink, as a terminal cursor does. It tells the reader that more output may come.
  cursor: {
    display: 'inline-block',
    width: '1ch',
    height: '1.1em',
    marginInlineStart: '1px',
    verticalAlign: 'text-bottom',
    backgroundColor: colors.fgMuted,
    animationName: { default: blink, [NO_MOTION]: 'none' },
    animationDuration: '1s',
    animationTimingFunction: 'steps(1, end)',
    animationIterationCount: 'infinite',
  },
});
