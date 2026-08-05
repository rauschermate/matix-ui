import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['2'],
    cursor: 'pointer',
    userSelect: 'none',
  },

  track: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    width: '40px',
    height: '22px',
    borderRadius: radii.full,
    backgroundColor: {
      default: colors.bgMuted,
    },
    // Theme-driven hooks — themes set --mtx-switch-* on :root[data-theme="..."].
    backgroundImage: {
      default: 'var(--mtx-switch-image, none)',
      ':hover': 'var(--mtx-switch-image-hover, var(--mtx-switch-image, none))',
    },
    backdropFilter: {
      default: 'var(--mtx-switch-backdrop-filter, none)',
      ':hover': 'var(--mtx-switch-backdrop-filter-hover, var(--mtx-switch-backdrop-filter, none))',
    },
    WebkitBackdropFilter: {
      default: 'var(--mtx-switch-backdrop-filter, none)',
      ':hover': 'var(--mtx-switch-backdrop-filter-hover, var(--mtx-switch-backdrop-filter, none))',
    },
    boxShadow: {
      default: 'var(--mtx-switch-shadow, none)',
      ':hover': 'var(--mtx-switch-shadow-hover, var(--mtx-switch-shadow, none))',
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    borderWidth: '0',
    padding: '2px',
    cursor: 'pointer',
    outline: 'none',
    flexShrink: 0,
    transitionProperty: 'background-color',
    transitionDuration: '150ms',
    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },

  // `backgroundColor: accent` alone is invisible under a theme that paints a
  // `--mtx-switch-image` — a background-image always covers the color beneath
  // it. Themes with a material track (Skeuomorphic, Claymorphic) opt into an
  // accent-tinted checked state through these hooks; ones that don't fall back
  // through to their resting image and shadow, unchanged.
  trackChecked: {
    backgroundColor: colors.accent,
    backgroundImage: 'var(--mtx-switch-image-checked, var(--mtx-switch-image, none))',
    boxShadow: {
      default: 'var(--mtx-switch-shadow-checked, var(--mtx-switch-shadow, none))',
      ':hover':
        'var(--mtx-switch-shadow-checked-hover, var(--mtx-switch-shadow-checked, var(--mtx-switch-shadow, none)))',
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

  trackDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },

  thumb: {
    display: 'block',
    width: '18px',
    height: '18px',
    borderRadius: radii.full,
    backgroundColor: colors.bgBase,
    boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
    transitionProperty: 'transform',
    transitionDuration: '150ms',
    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },

  thumbChecked: {
    transform: 'translateX(18px)',
  },

  label: {
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
  },
});
