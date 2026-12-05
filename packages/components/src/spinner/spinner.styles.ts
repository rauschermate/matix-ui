import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

const spin = stylex.keyframes({
  from: { transform: 'rotate(0deg)' },
  to: { transform: 'rotate(360deg)' },
});

export const styles = stylex.create({
  // A copy of VisuallyHidden: importing it adds a shared chunk to the library bundle.
  label: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: '0px',
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    borderWidth: 0,
  },

  root: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  // The rotation is the message, so reduced motion slows it instead of
  // stopping it: a still arc reads as a broken icon.
  svg: {
    animationName: spin,
    animationDuration: {
      default: '0.75s',
      [NO_MOTION]: '1.5s',
    },
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },

  track: {
    stroke: colors.bgMuted,
  },

  indicator: {
    stroke: colors.primary,
  },

  // ── Sizes ──
  sm: { width: '16px', height: '16px' },
  md: { width: '20px', height: '20px' },
  lg: { width: '28px', height: '28px' },
  xl: { width: '36px', height: '36px' },
});
