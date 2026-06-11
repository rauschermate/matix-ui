import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight } from '@matix/tokens/typography.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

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
    backgroundColor: colors.bgMuted,
    // Theme-driven hooks — themes set --mtx-progress-* on :root[data-theme="..."].
    backgroundImage: 'var(--mtx-progress-image, none)',
    boxShadow: 'var(--mtx-progress-shadow, none)',
    backdropFilter: 'var(--mtx-progress-backdrop-filter, none)',
    WebkitBackdropFilter: 'var(--mtx-progress-backdrop-filter, none)',
    borderRadius: radii.full,
    overflow: 'hidden',
  },

  trackSm: {
    height: '4px',
  },

  trackLg: {
    height: '10px',
  },

  indicator: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: radii.full,
    transitionProperty: 'width',
    transitionDuration: {
      default: '400ms',
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },

  indicatorIndeterminate: {
    width: '40%',
    animationName: 'indeterminateProgress',
    animationDuration: {
      default: '1.5s',
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
    animationIterationCount: 'infinite',
  },
});
