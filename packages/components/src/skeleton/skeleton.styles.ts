import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { radii } from '@matixui/tokens/radii.stylex';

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
    backgroundColor: `var(${hooks.skeletonBg}, ${String(colors.bgMuted)})`,
    borderRadius: radii.sm,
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
    borderRadius: radii.sm,
  },
  circular: {
    borderRadius: radii.full,
  },
  rectangular: {
    borderRadius: radii.none,
  },
  rounded: {
    borderRadius: radii.lg,
  },
});
