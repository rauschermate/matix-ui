import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { lineHeight } from '@matixui/tokens/typography.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

// The row sets these to 1 when more items hide past the left or the right
// edge. They are physical, as the mask gradient is; the row maps them from
// the reading direction.
export const FADE_LEFT = '--mtx-suggestion-fade-left';
export const FADE_RIGHT = '--mtx-suggestion-fade-right';

// A wrapping root carries the default marker and `data-wrap`, so its items
// can wrap their text with no React Context. StyleX resolves `when` only
// inline in `create`, hence the repetition.
export const wrapMarker = stylex.defaultMarker();

const FADE = String(spacing['8']);
// Room for the focus ring of an item: the scroll box clips its overflow.
const RING = '4px';

const rise = stylex.keyframes({
  from: { opacity: 0, translate: `0 ${String(spacing['1'])}` },
  to: { opacity: 1, translate: '0 0' },
});

export const styles = stylex.create({
  root: {
    display: 'flex',
    gap: spacing['2'],
    minWidth: 0,
    padding: RING,
    margin: `-${RING}`,
    overflowX: 'auto',
    overflowY: 'hidden',
    overscrollBehaviorX: 'contain',
    scrollbarWidth: 'none',
    '::-webkit-scrollbar': { display: 'none' },
    // A focused item scrolls clear of the fade.
    scrollPaddingInline: FADE,
    maskImage: `linear-gradient(to right, transparent, #000 calc(var(${FADE_LEFT}, 0) * ${FADE}), #000 calc(100% - var(${FADE_RIGHT}, 0) * ${FADE}), transparent)`,
  },
  wrap: {
    flexWrap: 'wrap',
    overflowX: 'visible',
    overflowY: 'visible',
    maskImage: 'none',
  },

  // In a wrapping row, an item wider than the row wraps its text, so it
  // does not overflow a narrow screen.
  item: {
    flexShrink: { default: 0, [stylex.when.ancestor('[data-wrap]')]: 1 },
    maxWidth: { default: null, [stylex.when.ancestor('[data-wrap]')]: '100%' },
    height: { default: null, [stylex.when.ancestor('[data-wrap]')]: 'auto' },
    paddingBlock: { default: null, [stylex.when.ancestor('[data-wrap]')]: spacing['1'] },
    whiteSpace: { default: 'nowrap', [stylex.when.ancestor('[data-wrap]')]: 'normal' },
    lineHeight: { default: null, [stylex.when.ancestor('[data-wrap]')]: lineHeight.snug },
    borderRadius: radii.full,
  },

  // Short steps that shrink, so the row arrives as one wave. Items past the
  // sixth arrive with the sixth.
  enter: {
    animationName: { default: rise, [NO_MOTION]: 'none' },
    animationDuration: motion.durationModerate,
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'backwards',
    animationDelay: {
      default: '0ms',
      ':nth-child(2)': '30ms',
      ':nth-child(3)': '55ms',
      ':nth-child(4)': '75ms',
      ':nth-child(5)': '90ms',
      ':nth-child(n+6)': '100ms',
    },
  },
});
