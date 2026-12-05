import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

export const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    width: '100%',
    borderRadius: radii.lg,
    border: `1px solid ${String(colors.border)}`,
    overflow: 'hidden',
  },

  item: {
    borderBlockEndWidth: {
      default: '1px',
      ':last-child': '0',
    },
    borderBlockEndStyle: 'solid',
    borderBlockEndColor: colors.border,
  },

  header: {
    margin: '0px',
    padding: '0px',
  },

  trigger: {
    fontFamily: 'inherit',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingBlock: spacing['4'],
    paddingInline: spacing['4'],
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.snug,
    color: colors.fgBase,
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    cursor: 'pointer',
    outline: 'none',
    borderWidth: 0,
    borderStyle: 'none',
    textAlign: 'start',
    gap: spacing['2'],
  },

  // The transparent outline is the ring in forced colors. See Button.
  triggerFocusVisible: {
    boxShadow: {
      default: null,
      ':focus-visible': `inset 0 0 0 2px ${String(colors.borderFocus)}`,
    },
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '-2px',
  },

  triggerDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },

  panel: {
    overflow: 'hidden',
    fontSize: fontSize.base,
    lineHeight: lineHeight.relaxed,
    color: colors.fgMuted,
  },

  panelContent: {
    paddingBlock: `0px ${String(spacing['4'])}`,
    paddingInline: spacing['4'],
  },

  icon: {
    display: 'inline-flex',
    fontSize: '16px',
    flexShrink: 0,
    transition: `transform ${motion.durationNormal} ${motion.easingDefault}`,
    '@media (prefers-reduced-motion: reduce)': {
      transitionDuration: '0s',
    },
  },

  iconOpen: {
    transform: 'rotate(180deg)',
  },
});

export const overlayAnimations = stylex.create({
  panel: {
    // Base UI Accordion uses height animation via data attributes
    // The panel collapses/expands its height — we set the transition here.
    transitionProperty: 'height',
    transitionDuration: {
      default: motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },
});
