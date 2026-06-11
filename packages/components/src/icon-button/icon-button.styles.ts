import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { radii } from '@matix/tokens/radii.stylex';

export const styles = stylex.create({
  // Theme-driven visual hooks. Themes set the `--mtx-btn-*` custom properties on
  // `:root[data-theme="..."]`; the component consumes them with safe fallbacks
  // so the modern theme (no overrides) renders cleanly.
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    fontFamily: 'inherit',
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: radii.md,
    cursor: 'pointer',
    userSelect: 'none',
    outline: 'none',
    padding: 0,
    WebkitTapHighlightColor: 'transparent',
    backgroundImage: {
      default: 'var(--mtx-btn-image, none)',
      ':hover': 'var(--mtx-btn-image-hover, var(--mtx-btn-image, none))',
      ':active': 'var(--mtx-btn-image-active, var(--mtx-btn-image, none))',
    },
    boxShadow: {
      default: 'var(--mtx-btn-shadow, none)',
      ':hover': 'var(--mtx-btn-shadow-hover, var(--mtx-btn-shadow, none))',
      ':active': 'var(--mtx-btn-shadow-active, var(--mtx-btn-shadow, none))',
    },
    transform: {
      default: 'var(--mtx-btn-transform, none)',
      ':hover': 'var(--mtx-btn-transform-hover, none)',
      ':active': 'var(--mtx-btn-transform-active, none)',
    },
    backdropFilter: {
      default: 'var(--mtx-btn-backdrop-filter, none)',
      ':hover': 'var(--mtx-btn-backdrop-filter-hover, var(--mtx-btn-backdrop-filter, none))',
    },
    WebkitBackdropFilter: {
      default: 'var(--mtx-btn-backdrop-filter, none)',
      ':hover': 'var(--mtx-btn-backdrop-filter-hover, var(--mtx-btn-backdrop-filter, none))',
    },
  },

  // ── Variants ──
  solid: {
    backgroundColor: {
      default: colors.accent,
      ':hover': colors.accentHover,
      ':active': colors.accentActive,
    },
    color: colors.accentFg,
    backgroundImage: {
      default: 'var(--mtx-btn-solid-image, var(--mtx-btn-image, none))',
      ':hover':
        'var(--mtx-btn-solid-image-hover, var(--mtx-btn-solid-image, var(--mtx-btn-image, none)))',
      ':active':
        'var(--mtx-btn-solid-image-active, var(--mtx-btn-solid-image, var(--mtx-btn-image, none)))',
    },
    boxShadow: {
      default: 'var(--mtx-btn-solid-shadow, var(--mtx-btn-shadow, none))',
      ':hover':
        'var(--mtx-btn-solid-shadow-hover, var(--mtx-btn-solid-shadow, var(--mtx-btn-shadow, none)))',
      ':active':
        'var(--mtx-btn-solid-shadow-active, var(--mtx-btn-solid-shadow, var(--mtx-btn-shadow, none)))',
    },
  },
  outline: {
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    color: colors.fgBase,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
  },
  ghost: {
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    color: colors.fgSubtle,
  },
  soft: {
    backgroundColor: {
      default: colors.bgSubtle,
      ':hover': colors.bgMuted,
      ':active': colors.bgSubtle,
    },
    color: colors.fgSubtle,
  },

  // ── Sizes — square aspect ratio. fontSize drives child icon size via 1em. ──
  xs: { width: '24px', height: '24px', fontSize: '14px' },
  sm: { width: '28px', height: '28px', fontSize: '16px' },
  md: { width: '32px', height: '32px', fontSize: '18px' },
  lg: { width: '40px', height: '40px', fontSize: '20px' },

  // ── States ──
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
  focusVisible: {
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },
});
