import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { fontSize } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

// Funnel segments narrow left-to-right around a vertical axis of symmetry,
// so they grow in from that center line rather than from a baseline edge —
// the radial charts' bloomIn analog for a linear shape.
const growCenterX = stylex.keyframes({
  from: { transform: 'scaleX(0)' },
  to: { transform: 'scaleX(1)' },
});

export const styles = stylex.create({
  funnelEnter: {
    transformBox: 'fill-box',
    transformOrigin: 'center',
    animationName: growCenterX,
    animationDuration: {
      default: motion.durationLazy,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  // Stage name — recessive, the value carries the emphasis.
  funnelLabel: {
    fill: colors.fgSubtle,
    fontSize: fontSize.xs,
  },

  // Stage value — full-emphasis tabular figure right after the label.
  funnelValue: {
    fill: colors.fgBase,
    fontSize: fontSize.xs,
    fontVariantNumeric: 'tabular-nums',
  },
});
