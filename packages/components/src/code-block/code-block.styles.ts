import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { fontSize, fontFamily, lineHeight } from '@matixui/tokens/typography.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

// `size="sm"` on Root sets these, so one prop restyles every part. Without
// them, each part falls back to the default size.
const FONT = '--mtx-code-font';
const PAD = '--mtx-code-pad';
const PAD_BLOCK = '--mtx-code-pad-block';
const ACTION = '--mtx-code-action';
const ICON = '--mtx-code-icon';
const NUMBERS = '--mtx-code-numbers';

// Content sets these inline: they hold values from props that CSS cannot know.
export const START = '--mtx-code-start';
export const DIGITS = '--mtx-code-digits';
export const MAX_HEIGHT = '--mtx-code-max-height';

const font = `var(${FONT}, ${String(fontSize.sm)})`;
const pad = `var(${PAD}, ${String(spacing['4'])})`;
// The boxes of IconButton `sm` and `xs`.
const action = `var(${ACTION}, calc(${String(fontSize.sm)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1.5'])} + 2px))`;
const marker = `calc(${pad} / 2 - 0.5ch)`;

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: colors.bgSubtle,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
    // Line backgrounds and the scrollbar would otherwise paint over the corners.
    overflow: 'hidden',
    // A highlighter that writes `light-dark()` colors reads this. A page that
    // follows the OS often sets no color-scheme, and appearance.css sets the
    // hook when the page forces a mode.
    colorScheme: {
      default: `var(${hooks.colorScheme}, light)`,
      '@media (prefers-color-scheme: dark)': `var(${hooks.colorScheme}, dark)`,
    },
  },
  rootSm: {
    [FONT]: fontSize.xs,
    [PAD]: spacing['3'],
    [PAD_BLOCK]: spacing['2'],
    [ACTION]: `calc(${String(fontSize.xs)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1'])} + 2px)`,
    [ICON]: '12px',
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['2'],
    minHeight: action,
    paddingBlock: spacing['1'],
    paddingInlineStart: pad,
    paddingInlineEnd: spacing['1'],
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: colors.border,
  },

  title: {
    flexGrow: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontFamily: fontFamily.mono,
    fontSize: font,
    color: colors.fgMuted,
  },

  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['1'],
    marginInlineStart: 'auto',
  },

  // The <pre> is the scroll region.
  content: {
    margin: 0,
    paddingBlock: `var(${PAD_BLOCK}, ${String(spacing['3'])})`,
    paddingInline: 0,
    maxHeight: `var(${MAX_HEIGHT}, none)`,
    overflow: 'auto',
    fontFamily: fontFamily.mono,
    fontSize: font,
    lineHeight: lineHeight.relaxed,
    color: colors.fgBase,
    textAlign: 'start',
    whiteSpace: 'pre',
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${String(colors.borderFocus)}`,
    },
    outlineOffset: '-2px',
  },
  contentWrap: {
    whiteSpace: 'pre-wrap',
    // Wrap at spaces first, and break a long token (a URL, a hash) only when it must.
    overflowWrap: 'anywhere',
  },
  lineNumbers: {
    [NUMBERS]: 'block',
  },

  // Lines are blocks; without max-content a line background stops at the
  // visible edge when the block scrolls sideways.
  code: {
    display: 'block',
    width: 'max-content',
    minWidth: '100%',
    font: 'inherit',
    counterReset: `mtx-line var(${START}, 0)`,
  },
  codeWrap: {
    width: 'auto',
  },

  line: {
    position: 'relative',
    display: 'flex',
    paddingInline: pad,
    counterIncrement: 'mtx-line',
    '::before': {
      content: 'counter(mtx-line)',
      display: `var(${NUMBERS}, none)`,
      flexShrink: 0,
      minWidth: `calc(var(${DIGITS}, 2) * 1ch)`,
      marginInlineEnd: spacing['4'],
      textAlign: 'end',
      color: colors.fgMuted,
      userSelect: 'none',
    },
  },
  // An empty line keeps its height.
  lineText: {
    flexGrow: 1,
    minWidth: 0,
    minHeight: `calc(1em * ${String(lineHeight.relaxed)})`,
  },
  added: {
    backgroundColor: colors.successBg,
    textDecoration: 'none',
    '::after': {
      content: '"+"',
      position: 'absolute',
      insetInlineStart: marker,
      color: colors.success,
    },
  },
  removed: {
    backgroundColor: colors.destructiveBg,
    textDecoration: 'none',
    '::after': {
      content: '"-"',
      position: 'absolute',
      insetInlineStart: marker,
      color: colors.destructive,
    },
  },
  // A border, not a shadow: forced colors mode keeps borders and drops shadows.
  highlighted: {
    color: 'inherit',
    backgroundColor: colors.bgMuted,
    borderInlineStartWidth: '2px',
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors.primary,
    paddingInlineStart: `calc(${pad} - 2px)`,
  },

  copyButton: {
    width: action,
    height: action,
    fontSize: `var(${ICON}, 14px)`,
  },
  iconStack: {
    display: 'grid',
  },
  icon: {
    gridArea: '1 / 1',
    display: 'flex',
    strokeWidth: `var(${hooks.iconStrokeWidth}, 1.75)`,
  },
  iconTransition: {
    transitionProperty: 'opacity, transform',
    transitionTimingFunction: motion.easingEnter,
  },
  iconShown: {
    transitionDuration: {
      default: motion.durationNormal,
      [NO_MOTION]: '0s',
    },
  },
  iconHidden: {
    opacity: 0,
    transform: 'scale(0.9)',
    transitionDuration: {
      default: motion.durationFast,
      [NO_MOTION]: '0s',
    },
  },
});
