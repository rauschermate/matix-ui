import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

// The trigger carries the marker, so the text before it can follow its state.
export const marker = stylex.defaultMarker();

export const styles = stylex.create({
  root: {
    display: 'inline',
  },

  text: {
    borderRadius: radii.sm,
    boxDecorationBreak: 'clone',
    WebkitBoxDecorationBreak: 'clone',
    backgroundColor: {
      default: 'transparent',
      [stylex.when.siblingAfter(':is(:hover, [data-popup-open])')]:
        `color-mix(in oklab, ${String(colors.primary)} 14%, transparent)`,
    },
    transitionProperty: 'background-color',
    transitionDuration: { default: motion.durationNormal, [NO_MOTION]: '0s' },
    transitionTimingFunction: 'ease',
  },

  // The Badge pill as a button. A smaller box than the line keeps the line height.
  trigger: {
    marginInlineStart: '0.25em',
    marginBlock: 0,
    paddingBlock: '0.125em',
    verticalAlign: 'baseline',
    maxWidth: '16em',
    fontSize: '0.75em',
    lineHeight: lineHeight.none,
    cursor: 'default',
    borderColor: 'transparent',
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    backgroundColor: {
      default: `color-mix(in oklab, ${String(colors.primary)} 10%, ${String(colors.bgBase)})`,
      ':is(:hover, [data-popup-open])': `color-mix(in oklab, ${String(colors.primary)} 18%, ${String(colors.bgBase)})`,
    },
  },

  host: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },

  popup: {
    width: 'min(320px, calc(100vw - 16px))',
    padding: spacing['1'],
  },

  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    maxHeight: 'min(320px, 50vh)',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
  },

  source: {
    display: 'grid',
    gap: spacing['0.5'],
    paddingBlock: spacing['2'],
    paddingInline: spacing['2.5'],
    borderRadius: radii.md,
    color: colors.fgBase,
    textDecorationLine: 'none',
    backgroundColor: { default: 'transparent', ':hover': colors.bgSubtle },
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    boxShadow: {
      default: null,
      ':focus-visible': `inset 0 0 0 2px ${String(colors.borderFocus)}`,
    },
  },

  title: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.snug,
    overflowWrap: 'anywhere',
  },

  url: {
    fontSize: fontSize.xs,
    color: colors.fgMuted,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  description: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgMuted,
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    overflowWrap: 'anywhere',
  },

  quote: {
    margin: 0,
    marginInline: spacing['2.5'],
    marginBlock: spacing['1'],
    paddingInlineStart: spacing['3'],
    borderInlineStartWidth: '2px',
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors.border,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    fontStyle: 'italic',
    color: colors.fgMuted,
    overflowWrap: 'anywhere',
  },
});
