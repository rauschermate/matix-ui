import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { motion } from '@matixui/tokens/motion.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

export const styles = stylex.create({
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
