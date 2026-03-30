import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

const spin = stylex.keyframes({
  from: { transform: 'rotate(0deg)' },
  to: { transform: 'rotate(360deg)' },
});

export const styles = stylex.create({
  root: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  svg: {
    animationName: {
      default: spin,
      [NO_MOTION]: 'none',
    },
    animationDuration: '0.75s',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },

  track: {
    stroke: colors.bgMuted,
  },

  indicator: {
    stroke: colors.accent,
  },

  // ── Sizes ──
  sm:  { width: '16px', height: '16px' },
  md:  { width: '20px', height: '20px' },
  lg:  { width: '28px', height: '28px' },
  xl:  { width: '36px', height: '36px' },
});
