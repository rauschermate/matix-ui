import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
const HC = '@media (forced-colors: active)';
// `:dir(rtl)` does not survive consumer CSS tooling. See Breadcrumb.
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';

// The image is 2.5 times the width of the text, and the bright band sits
// between 40% and 60%. So the band is out of view at each end of the sweep.
const SIZE = '250% 100%';
const GRADIENT = `linear-gradient(90deg, ${String(colors.fgMuted)} 40%, ${String(colors.fgBase)} 50%, ${String(colors.fgMuted)} 60%)`;

const sweep = stylex.keyframes({
  from: { backgroundPosition: '100% 0' },
  to: { backgroundPosition: '0% 0' },
});

const sweepRtl = stylex.keyframes({
  from: { backgroundPosition: '0% 0' },
  to: { backgroundPosition: '100% 0' },
});

export const styles = stylex.create({
  root: {
    backgroundImage: { default: GRADIENT, [NO_MOTION]: 'none', [HC]: 'none' },
    backgroundSize: SIZE,
    backgroundRepeat: 'no-repeat',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: {
      default: 'transparent',
      [NO_MOTION]: 'currentColor',
      [HC]: 'currentColor',
    },
    animationName: { default: sweep, [RTL]: sweepRtl, [NO_MOTION]: 'none' },
    animationDuration: '2s',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
    animationFillMode: 'both',
  },

  once: {
    animationIterationCount: 1,
  },
});

// Trace.Title carries this style. It shimmers only while its row has
// `data-status="running"`, so the status needs no React Context. StyleX
// resolves `when` only inline in `create`, hence the repetition.
export const runningStyles = stylex.create({
  text: {
    backgroundImage: {
      default: null,
      [stylex.when.ancestor('[data-status="running"]')]: {
        default: GRADIENT,
        [NO_MOTION]: 'none',
        [HC]: 'none',
      },
    },
    backgroundSize: SIZE,
    backgroundRepeat: 'no-repeat',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: {
      default: null,
      [stylex.when.ancestor('[data-status="running"]')]: {
        default: 'transparent',
        [NO_MOTION]: 'currentColor',
        [HC]: 'currentColor',
      },
    },
    animationName: {
      default: null,
      [stylex.when.ancestor('[data-status="running"]')]: {
        default: sweep,
        [RTL]: sweepRtl,
        [NO_MOTION]: 'none',
      },
    },
    animationDuration: '2s',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },
});
