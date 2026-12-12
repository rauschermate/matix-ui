import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

export const styles = stylex.create({
  root: {
    width: '100%',
  },

  trigger: {
    fontFamily: 'inherit',
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['2'],
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.fgBase,
    cursor: 'pointer',
    outline: 'none',
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderStyle: 'none',
    padding: '0px',
    userSelect: 'none',
  },

  // The transparent outline is the ring in forced colors. See Button.
  triggerFocusVisible: {
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '2px',
    borderRadius: {
      default: null,
      ':focus-visible': radii.sm,
    },
  },

  triggerDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },

  panel: {
    overflow: 'hidden',
  },

  // The auto margin pins the icon to the end when `sx` widens the trigger.
  icon: {
    display: 'inline-flex',
    flexShrink: 0,
    marginInlineStart: 'auto',
    fontSize: '16px',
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
    transitionProperty: 'height',
    transitionDuration: {
      default: motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },
});
