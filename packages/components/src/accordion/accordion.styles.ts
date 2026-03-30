import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { motion } from '@matix/tokens/motion.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

export const styles = stylex.create({
  root: {
    width: '100%',
    borderRadius: '8px',
    border: `1px solid ${String(colors.border)}`,
    overflow: 'hidden',
  },

  item: {
    borderBottom: `1px solid ${String(colors.border)}`,
    ':last-child': {
      borderBottom: 'none',
    },
  },

  header: {
    margin: '0px',
    padding: '0px',
  },

  trigger: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingBlock: '16px',
    paddingInline: '16px',
    fontSize: '14px',
    fontWeight: 500,
    lineHeight: 1.4,
    color: colors.fgBase,
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    cursor: 'pointer',
    outline: 'none',
    borderWidth: 0,
    borderStyle: 'none',
    textAlign: 'left',
    gap: '8px',
  },

  triggerFocusVisible: {
    boxShadow: `inset 0 0 0 2px ${String(colors.borderFocus)}`,
  },

  triggerDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },

  panel: {
    overflow: 'hidden',
    fontSize: '14px',
    lineHeight: 1.6,
    color: colors.fgMuted,
  },

  panelContent: {
    paddingBlock: '0px 16px',
    paddingInline: '16px',
  },

  icon: {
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
