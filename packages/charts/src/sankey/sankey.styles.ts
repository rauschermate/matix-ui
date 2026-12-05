import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { fontSize } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

export const styles = stylex.create({
  // Ribbon. The series stroke (from strokeSlot of the source node) carries
  // the color; width is the flow value, applied as a geometry-driven dynamic
  // style. Opacity lifts on hover so the hovered flow reads above the rest.
  link: {
    fill: 'none',
    strokeOpacity: {
      default: 0.4,
      ':hover': 0.6,
    },
    transitionProperty: 'stroke-opacity',
    transitionDuration: {
      default: motion.durationFast,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },

  linkActive: {
    strokeOpacity: 0.65,
  },

  // Flow value → ribbon thickness. Data-driven geometry, not a themeable
  // property, so it's a dynamic style (same pattern as chart.styles.ts).
  linkWidth: (width: number) => ({
    strokeWidth: Math.max(1, width),
  }),

  node: {
    stroke: 'none',
  },

  nodeLabel: {
    fill: colors.fgBase,
    fontSize: fontSize.xs,
    userSelect: 'none',
  },
});
