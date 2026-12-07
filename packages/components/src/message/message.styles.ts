import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontFamily, fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
const HC = '@media (forced-colors: active)';
// Touch screens have no hover, so there the actions stay visible.
const HOVER = '@media (hover: hover) and (pointer: fine)';

// Root carries the default marker and `data-from`. The parts read the side
// through `when.ancestor`, so they need no React Context. StyleX resolves
// `when` only inline in `create`, hence the repetition.
export const rootMarker = stylex.defaultMarker();

const AVATAR = spacing['8'];
const AVATAR_SPACE = `calc(${String(AVATAR)} + ${String(spacing['3'])})`;

const rise = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(6px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
});

export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['2'],
    minWidth: 0,
    fontSize: fontSize.md,
    lineHeight: lineHeight.relaxed,
    color: colors.fgBase,
  },
  rootAssistant: {
    paddingInlineStart: { default: null, ':has(> [data-message-avatar])': AVATAR_SPACE },
  },
  rootUser: {
    paddingInlineEnd: { default: null, ':has(> [data-message-avatar])': AVATAR_SPACE },
  },
  enter: {
    animationName: { default: rise, [NO_MOTION]: 'none' },
    animationDuration: motion.durationSlow,
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  // Out of the flow, so the content starts at the top of the turn next to it.
  avatar: {
    position: 'absolute',
    insetBlockStart: 0,
    insetInlineStart: { default: 0, [stylex.when.ancestor('[data-from="user"]')]: 'auto' },
    insetInlineEnd: { default: 'auto', [stylex.when.ancestor('[data-from="user"]')]: 0 },
  },

  // The user turn is a bubble at the inline end; the assistant turn is plain text.
  content: {
    boxSizing: 'border-box',
    minWidth: 0,
    maxWidth: { default: '100%', [stylex.when.ancestor('[data-from="user"]')]: '80%' },
    alignSelf: { default: null, [stylex.when.ancestor('[data-from="user"]')]: 'flex-end' },
    paddingBlock: { default: null, [stylex.when.ancestor('[data-from="user"]')]: spacing['2.5'] },
    paddingInline: { default: null, [stylex.when.ancestor('[data-from="user"]')]: spacing['4'] },
    borderRadius: { default: null, [stylex.when.ancestor('[data-from="user"]')]: radii['2xl'] },
    backgroundColor: {
      default: null,
      [stylex.when.ancestor('[data-from="user"]')]: colors.bgMuted,
    },
    // Forced colors drops the fill, so the bubble needs an edge.
    outline: {
      default: null,
      [stylex.when.ancestor('[data-from="user"]')]: { default: null, [HC]: '1px solid' },
    },
    overflowWrap: 'anywhere',
  },

  footer: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing['2'],
    minWidth: 0,
    alignSelf: { default: null, [stylex.when.ancestor('[data-from="user"]')]: 'flex-end' },
    fontSize: fontSize.xs,
    lineHeight: lineHeight.normal,
    color: colors.fgMuted,
  },

  // At an edge of the footer, the negative margin lines the icon up with the
  // text edge, not the edge of the ghost button around it. Not on a side next
  // to meta text: a theme that draws the button body would touch the text.
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['0.5'],
    marginInlineStart: { default: null, ':first-child': `calc(-1 * ${String(spacing['1.5'])})` },
    marginInlineEnd: { default: null, ':last-child': `calc(-1 * ${String(spacing['1.5'])})` },
  },

  // Hidden only where a pointer can hover. Keyboard focus anywhere in the turn
  // shows the row, and a pressed rating keeps it in view.
  actionsReveal: {
    opacity: {
      default: null,
      [HOVER]: {
        default: 0,
        ':focus-within': 1,
        ':has([aria-pressed="true"])': 1,
        [stylex.when.ancestor(':hover')]: 1,
        [stylex.when.ancestor(':focus-within')]: 1,
      },
    },
    transitionProperty: 'opacity',
    transitionDuration: { default: motion.durationNormal, [NO_MOTION]: '0s' },
    transitionTimingFunction: motion.easingDefault,
  },

  // Forced colors paints bgMuted as Canvas, so the pressed state takes Highlight there.
  pressed: {
    forcedColorAdjust: 'none',
    backgroundColor: {
      default: colors.bgMuted,
      [HC]: 'Highlight',
    },
    color: { default: colors.fgBase, [HC]: 'HighlightText' },
  },
});

// Message.Content styles the plain HTML that a markdown renderer gives it.
// StyleX has no descendant selector, so each key starts with `:is(*)` (the
// element itself) and adds a combinator after it; StyleX appends the key to
// the class of the element. Three rules keep this safe:
// - The rules sit on an inner element, so `sx` on Content cannot replace them.
// - An element with a class keeps its own look, so CodeBlock and other
//   components in the content are left alone. Only the space between blocks
//   applies to them.
// - Where two rules meet on one element, specificity decides, never the order:
//   `:first-child` (0,2,0) beats a heading (0,1,1), which beats a child (0,1,0).
const C = ':is(*)';
const H = ':is(h1, h2, h3, h4, h5, h6)';
const BARE = ':not([class])';
const NESTED = `${C} :is(li, blockquote)${BARE} > `;
const INLINE_CODE = `${C} :not(pre) > code${BARE}`;
const PRE = `${C} pre${BARE}`;
const TABLE = `${C} table${BARE}`;
const CELL = `${C} :is(th, td)${BARE}`;
const LINK = `${C} a${BARE}`;
const QUOTE = `${C} blockquote${BARE}`;
const LIST = `${C} :is(ul, ol)${BARE}`;
const HR = `${C} hr${BARE}`;
const IMG = `${C} img${BARE}`;

export const prose = stylex.create({
  root: {
    marginBlockStart: {
      default: null,
      [`${C} > *`]: '0.75em',
      [`${C} > ${H}`]: '1.5em',
      [`${C} > ${H} + :not(${H})`]: '0.5em',
      [`${C} > hr`]: '1.25em',
      [`${C} > :first-child`]: 0,
      [`${NESTED}*`]: '0.5em',
      [`${NESTED}:first-child`]: 0,
      [`${C} li${BARE} + li${BARE}`]: '0.25em',
    },
    marginBlockEnd: {
      default: null,
      [`${C} > *`]: 0,
      [`${C} > hr`]: '1.25em',
      [`${C} > :last-child`]: 0,
      [`${NESTED}*`]: 0,
    },
    marginInline: { default: null, [QUOTE]: 0 },

    fontSize: {
      default: null,
      [`${C} h1${BARE}`]: '1.375em',
      [`${C} h2${BARE}`]: '1.25em',
      [`${C} h3${BARE}`]: '1.125em',
      [`${C} :is(h4, h5, h6)${BARE}`]: '1em',
      [INLINE_CODE]: '0.875em',
      [PRE]: '0.875em',
      [TABLE]: '0.875em',
    },
    fontWeight: {
      default: null,
      [`${C} ${H}${BARE}`]: fontWeight.semibold,
      [`${C} :is(strong, b, th)${BARE}`]: fontWeight.semibold,
    },
    lineHeight: {
      default: null,
      [`${C} ${H}${BARE}`]: lineHeight.snug,
      [TABLE]: lineHeight.normal,
    },
    textWrap: {
      default: null,
      [`${C} ${H}${BARE}`]: 'balance',
      [`${C} p${BARE}`]: 'pretty',
    },
    fontFamily: { default: null, [`${C} :is(code, kbd, samp, pre)${BARE}`]: fontFamily.mono },
    color: { default: null, [QUOTE]: colors.fgMuted, [LINK]: 'inherit' },

    textDecorationLine: { default: null, [LINK]: 'underline' },
    textDecorationThickness: { default: null, [LINK]: '1px' },
    textUnderlineOffset: { default: null, [LINK]: '0.2em' },
    textDecorationColor: {
      default: null,
      [LINK]: colors.borderStrong,
      [`${LINK}:hover`]: 'currentColor',
    },

    // The first column starts at the text edge, under the paragraphs.
    paddingInlineStart: {
      default: null,
      [LIST]: '1.5em',
      [QUOTE]: '1em',
      [`${CELL}:first-child`]: 0,
    },
    paddingInline: { default: null, [INLINE_CODE]: '0.3em', [PRE]: spacing['4'], [CELL]: '0.75em' },
    paddingBlock: { default: null, [INLINE_CODE]: '0.1em', [PRE]: spacing['3'], [CELL]: '0.5em' },
    listStyleType: {
      default: null,
      [`${C} ul${BARE}`]: 'disc',
      [`${C} ol${BARE}`]: 'decimal',
      [`${C} ul${BARE} ul${BARE}`]: 'circle',
    },

    // A tint of the text color, so inline code reads on the page and in the bubble.
    backgroundColor: {
      default: null,
      [INLINE_CODE]: 'color-mix(in oklab, currentColor 8%, transparent)',
      [PRE]: colors.bgSubtle,
    },
    borderRadius: { default: null, [INLINE_CODE]: radii.sm, [PRE]: radii.lg, [IMG]: radii.md },
    borderWidth: { default: null, [PRE]: '1px', [HR]: 0 },
    borderStyle: { default: null, [PRE]: 'solid' },
    borderColor: { default: null, [PRE]: colors.border },
    borderInlineStartWidth: { default: null, [QUOTE]: '2px' },
    borderInlineStartStyle: { default: null, [QUOTE]: 'solid' },
    borderInlineStartColor: { default: null, [QUOTE]: colors.borderStrong },
    borderBlockStartWidth: { default: null, [HR]: '1px' },
    borderBlockStartStyle: { default: null, [HR]: 'solid' },
    borderBlockStartColor: { default: null, [HR]: colors.border },
    borderBlockEndWidth: { default: null, [CELL]: '1px' },
    borderBlockEndStyle: { default: null, [CELL]: 'solid' },
    borderBlockEndColor: { default: null, [CELL]: colors.border },

    // A wide table or code block scrolls on the inline axis. Its text breaks
    // only at spaces, so the scroll starts before a word breaks.
    display: { default: null, [TABLE]: 'block' },
    width: { default: null, [TABLE]: 'max-content' },
    maxWidth: { default: null, [TABLE]: '100%', [IMG]: '100%' },
    height: { default: null, [IMG]: 'auto', [HR]: 0 },
    overflowX: { default: null, [TABLE]: 'auto', [PRE]: 'auto' },
    overflowWrap: { default: null, [TABLE]: 'normal', [PRE]: 'normal' },
    borderCollapse: { default: null, [TABLE]: 'collapse' },
    textAlign: { default: null, [`${C} th${BARE}`]: 'start' },
    verticalAlign: { default: null, [CELL]: 'top' },
  },
});
