import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { fontSize, lineHeight } from '@matixui/tokens/typography.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
const FOCUSED = ':has(textarea:focus-visible)';
const DISABLED = ':has(textarea:disabled)';

// The root carries the default marker and `data-status`, so the submit icons
// follow the status through CSS and render right before hydration.
export const rootMarker = stylex.defaultMarker();

const spin = stylex.keyframes({
  from: { transform: 'rotate(0deg)' },
  to: { transform: 'rotate(360deg)' },
});

export const styles = stylex.create({
  // The field box of Input, drawn around the whole form. The ring shows only
  // for the textarea: a focused toolbar button draws its own ring.
  root: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['1'],
    boxSizing: 'border-box',
    width: '100%',
    padding: spacing['2'],
    cursor: 'text',
    color: colors.fgBase,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    backgroundColor: {
      default: `var(${hooks.fieldBg}, ${String(colors.bgBase)})`,
      [DISABLED]: colors.bgSubtle,
    },
    backgroundImage: `var(${hooks.fieldImage}, none)`,
    backdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    WebkitBackdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    borderWidth: `var(${hooks.fieldBorderWidth}, 1px)`,
    borderStyle: 'solid',
    borderColor: {
      default: `var(${hooks.fieldBorderColor}, ${String(colors.border)})`,
      ':hover': colors.borderFocus,
      ':focus-within': colors.borderFocus,
    },
    // Concentric with the toolbar buttons, which sit one padding from the edge.
    borderRadius: `calc(${String(radii.md)} + ${String(spacing['2'])})`,
    outline: { default: 'none', [FOCUSED]: '2px solid transparent' },
    outlineOffset: '2px',
    boxShadow: {
      default: `var(${hooks.fieldShadow}, none)`,
      [FOCUSED]: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px var(${hooks.fieldRing}, ${String(colors.borderFocus)})`,
    },
    opacity: { default: 1, [DISABLED]: 0.5 },
  },

  // The bare text field of Textarea with `autoResize`: the root draws the box and the ring.
  textarea: {
    display: 'block',
    boxSizing: 'border-box',
    width: '100%',
    // Without `field-sizing`, the field keeps three lines and scrolls.
    height: {
      default: null,
      '@supports not (field-sizing: content)': `calc(3lh + 2 * ${String(spacing['1.5'])})`,
    },
    maxHeight: `calc(8lh + 2 * ${String(spacing['1.5'])})`,
    margin: 0,
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['2'],
    overflow: 'auto',
    resize: 'none',
    fieldSizing: 'content' as never,
    font: 'inherit',
    color: 'inherit',
    backgroundColor: 'transparent',
    borderWidth: 0,
    outline: 'none',
    '::placeholder': {
      color: colors.fgMuted,
    },
  },

  attachments: {
    display: {
      default: 'flex',
      ':empty': 'none',
    },
    flexWrap: 'wrap',
    gap: spacing['1.5'],
  },

  attachment: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['1.5'],
    maxWidth: '100%',
    padding: spacing['1'],
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.bgSubtle,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.none,
  },

  thumbnail: {
    display: 'block',
    flexShrink: 0,
    width: spacing['6'],
    height: spacing['6'],
    objectFit: 'cover',
    borderRadius: radii.sm,
  },

  fileIcon: {
    display: 'flex',
    flexShrink: 0,
    fontSize: '16px',
    color: colors.fgMuted,
  },

  name: {
    minWidth: 0,
    maxWidth: '16rem',
    paddingInlineStart: spacing['1'],
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  toolbar: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['1'],
  },

  tools: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['1'],
  },

  submit: {
    marginInlineStart: 'auto',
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
    transitionProperty: { default: 'opacity, transform', [NO_MOTION]: 'none' },
    transitionTimingFunction: motion.easingEnter,
  },
  // One icon shows for each status. The shown icon enters slower than the
  // hidden one leaves. StyleX resolves `when` only inline, hence the repetition.
  send: {
    opacity: {
      default: 1,
      [stylex.when.ancestor('[data-status="submitted"]')]: 0,
      [stylex.when.ancestor('[data-status="streaming"]')]: 0,
    },
    transform: {
      default: 'none',
      [stylex.when.ancestor('[data-status="submitted"]')]: 'scale(0.9)',
      [stylex.when.ancestor('[data-status="streaming"]')]: 'scale(0.9)',
    },
    transitionDuration: {
      default: motion.durationNormal,
      [stylex.when.ancestor('[data-status="submitted"]')]: motion.durationFast,
      [stylex.when.ancestor('[data-status="streaming"]')]: motion.durationFast,
    },
  },
  loading: {
    opacity: { default: 0, [stylex.when.ancestor('[data-status="submitted"]')]: 1 },
    transform: {
      default: 'scale(0.9)',
      [stylex.when.ancestor('[data-status="submitted"]')]: 'none',
    },
    transitionDuration: {
      default: motion.durationFast,
      [stylex.when.ancestor('[data-status="submitted"]')]: motion.durationNormal,
    },
  },
  stop: {
    opacity: { default: 0, [stylex.when.ancestor('[data-status="streaming"]')]: 1 },
    transform: {
      default: 'scale(0.9)',
      [stylex.when.ancestor('[data-status="streaming"]')]: 'none',
    },
    transitionDuration: {
      default: motion.durationFast,
      [stylex.when.ancestor('[data-status="streaming"]')]: motion.durationNormal,
    },
  },
  // Covers the border of the box, so the dashed edge replaces it while files
  // are over the box. Root sets `data-dragging` on the DOM.
  dropZone: {
    position: 'absolute',
    inset: `calc(-1 * var(${hooks.fieldBorderWidth}, 1px))`,
    pointerEvents: 'none',
    borderWidth: '2px',
    borderStyle: 'dashed',
    borderColor: colors.borderFocus,
    borderRadius: 'inherit',
    backgroundColor: `color-mix(in oklab, ${String(colors.borderFocus)} 8%, transparent)`,
    opacity: { default: 0, [stylex.when.ancestor('[data-dragging]')]: 1 },
    transitionProperty: 'opacity',
    transitionDuration: {
      default: motion.durationFast,
      [stylex.when.ancestor('[data-dragging]')]: motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },
  // The rotation is the message, so reduced motion slows it, as Spinner does.
  spinner: {
    animationName: {
      default: null,
      [stylex.when.ancestor('[data-status="submitted"]')]: spin,
    },
    animationDuration: { default: '0.75s', [NO_MOTION]: '1.5s' },
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },
});
