import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight } from '@matixui/tokens/typography.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
const HC = '@media (forced-colors: active)';

const slide = stylex.keyframes({
  from: { transform: 'translateX(-100%)' },
  to: { transform: 'translateX(250%)' },
});

const slideRtl = stylex.keyframes({
  from: { transform: 'translateX(100%)' },
  to: { transform: 'translateX(-250%)' },
});

const pulse = stylex.keyframes({
  '0%, 100%': { opacity: 1 },
  '50%': { opacity: 0.4 },
});

// `:dir(rtl)` does not survive consumer CSS tooling. See Breadcrumb.
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['1.5'],
    width: '100%',
  },

  labelRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.fgBase,
  },

  valueLabel: {
    fontSize: fontSize.xs,
    color: colors.fgMuted,
  },

  track: {
    position: 'relative',
    height: '6px',
    width: '100%',
    backgroundColor: `var(${hooks.progressBg}, ${String(colors.bgMuted)})`,
    // Theme-driven hooks — themes set --mtx-progress-* on :root[data-theme="..."].
    backgroundImage: `var(${hooks.progressImage}, none)`,
    boxShadow: `var(${hooks.progressShadow}, none)`,
    backdropFilter: `var(${hooks.progressBackdropFilter}, none)`,
    WebkitBackdropFilter: `var(${hooks.progressBackdropFilter}, none)`,
    borderRadius: radii.full,
    overflow: 'hidden',
    // Forced colors drops the track fill; an edge shows the full range.
    outline: { default: null, [HC]: '1px solid' },
  },

  trackSm: {
    height: '4px',
  },

  trackLg: {
    height: '10px',
  },

  indicator: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    transitionProperty: 'width',
    transitionDuration: {
      default: '400ms',
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },

  success: { backgroundColor: colors.success },
  warning: { backgroundColor: colors.warning },
  destructive: { backgroundColor: colors.destructive },

  // A still 40% bar reads as a value. Reduced motion fills the track and
  // pulses it instead, so it still reads as "working".
  indicatorIndeterminate: {
    width: { default: '40%', [NO_MOTION]: '100%' },
    animationName: { default: slide, [RTL]: slideRtl, [NO_MOTION]: pulse },
    animationDuration: { default: '1.5s', [NO_MOTION]: '2s' },
    animationTimingFunction: {
      default: 'cubic-bezier(0.65, 0, 0.35, 1)',
      [NO_MOTION]: 'ease-in-out',
    },
    animationIterationCount: 'infinite',
  },
});
