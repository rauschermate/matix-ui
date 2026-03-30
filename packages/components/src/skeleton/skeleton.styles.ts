import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

// Define the pulse keyframe as a CSS animation name string.
// StyleX keyframes must be defined at module level.
const pulse = stylex.keyframes({
  '0%, 100%': { opacity: 1 },
  '50%': { opacity: 0.4 },
});

export const styles = stylex.create({
  base: {
    display: 'block',
    backgroundColor: colors.bgMuted,
    borderRadius: '4px',
    animationName: {
      default: pulse,
      [NO_MOTION]: 'none',
    },
    animationDuration: '1.5s',
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
  },

  // ── Shape variants ──
  text: {
    height: '1em',
    width: '100%',
    borderRadius: '4px',
  },
  circular: {
    borderRadius: '9999px',
  },
  rectangular: {
    borderRadius: '0px',
  },
  rounded: {
    borderRadius: '8px',
  },
});
