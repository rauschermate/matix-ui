import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  // Theme-driven visual hooks. Themes set the `--mtx-btn-*` custom properties on
  // `:root[data-theme="..."]`; the component consumes them with safe fallbacks
  // so the modern theme (no overrides) renders cleanly.
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing['1.5'],
    fontFamily: 'inherit',
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.none,
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: radii.md,
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    outline: 'none',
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
  // Variants expose per-variant `--mtx-btn-<variant>-*` hooks. Each hook falls
  // back through the shared base hook to the token default, so themes that only
  // set base hooks (or none) render exactly as before — only a theme that opts a
  // variant in (e.g. Liquid Glass) changes it.
  outline: {
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    backgroundImage: {
      default: 'var(--mtx-btn-outline-image, var(--mtx-btn-image, none))',
      ':hover':
        'var(--mtx-btn-outline-image-hover, var(--mtx-btn-image-hover, var(--mtx-btn-image, none)))',
    },
    boxShadow: {
      default: 'var(--mtx-btn-outline-shadow, var(--mtx-btn-shadow, none))',
      ':hover':
        'var(--mtx-btn-outline-shadow-hover, var(--mtx-btn-shadow-hover, var(--mtx-btn-shadow, none)))',
    },
    color: `var(--mtx-btn-outline-color, ${String(colors.fgBase)})`,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: `var(--mtx-btn-outline-border, ${String(colors.border)})`,
  },
  ghost: {
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    backgroundImage: {
      default: 'var(--mtx-btn-ghost-image, var(--mtx-btn-image, none))',
      ':hover':
        'var(--mtx-btn-ghost-image-hover, var(--mtx-btn-image-hover, var(--mtx-btn-image, none)))',
    },
    boxShadow: {
      default: 'var(--mtx-btn-ghost-shadow, var(--mtx-btn-shadow, none))',
      ':hover':
        'var(--mtx-btn-ghost-shadow-hover, var(--mtx-btn-shadow-hover, var(--mtx-btn-shadow, none)))',
    },
    backdropFilter: {
      default: 'var(--mtx-btn-ghost-backdrop, var(--mtx-btn-backdrop-filter, none))',
      ':hover':
        'var(--mtx-btn-ghost-backdrop-hover, var(--mtx-btn-backdrop-filter-hover, var(--mtx-btn-backdrop-filter, none)))',
    },
    WebkitBackdropFilter: {
      default: 'var(--mtx-btn-ghost-backdrop, var(--mtx-btn-backdrop-filter, none))',
      ':hover':
        'var(--mtx-btn-ghost-backdrop-hover, var(--mtx-btn-backdrop-filter-hover, var(--mtx-btn-backdrop-filter, none)))',
    },
    color: `var(--mtx-btn-ghost-color, ${String(colors.fgBase)})`,
  },
  soft: {
    backgroundColor: {
      default: colors.bgSubtle,
      ':hover': colors.bgMuted,
      ':active': colors.bgSubtle,
    },
    backgroundImage: {
      default: 'var(--mtx-btn-soft-image, var(--mtx-btn-image, none))',
      ':hover':
        'var(--mtx-btn-soft-image-hover, var(--mtx-btn-image-hover, var(--mtx-btn-image, none)))',
    },
    boxShadow: {
      default: 'var(--mtx-btn-soft-shadow, var(--mtx-btn-shadow, none))',
      ':hover':
        'var(--mtx-btn-soft-shadow-hover, var(--mtx-btn-shadow-hover, var(--mtx-btn-shadow, none)))',
    },
    color: `var(--mtx-btn-soft-color, ${String(colors.fgSubtle)})`,
    borderWidth: 'var(--mtx-btn-soft-border-width, 0)',
    borderStyle: 'solid',
    borderColor: 'var(--mtx-btn-soft-border, transparent)',
  },
  link: {
    backgroundColor: 'transparent',
    backgroundImage: 'var(--mtx-btn-link-image, var(--mtx-btn-image, none))',
    boxShadow: 'var(--mtx-btn-link-shadow, var(--mtx-btn-shadow, none))',
    backdropFilter: 'var(--mtx-btn-link-backdrop, var(--mtx-btn-backdrop-filter, none))',
    WebkitBackdropFilter: 'var(--mtx-btn-link-backdrop, var(--mtx-btn-backdrop-filter, none))',
    color: `var(--mtx-btn-link-color, ${String(colors.accent)})`,
    paddingBlock: '0px',
    paddingInline: '0px',
    borderRadius: '0px',
    textDecoration: {
      default: 'var(--mtx-btn-link-decoration, none)',
      ':hover': 'var(--mtx-btn-link-decoration-hover, underline)',
    },
    textDecorationColor: {
      default: 'var(--mtx-btn-link-decoration-color, currentColor)',
      ':hover': 'var(--mtx-btn-link-decoration-color-hover, currentColor)',
    },
    textUnderlineOffset: 'var(--mtx-btn-link-underline-offset, auto)',
  },
  destructive: {
    backgroundColor: {
      default: colors.destructive,
      ':hover': colors.destructive,
      ':active': colors.destructive,
    },
    color: colors.destructiveFg,
    filter: {
      default: 'none',
      ':hover': 'brightness(0.92)',
      ':active': 'brightness(0.85)',
    },
  },

  // ── Sizes ──
  // Inline padding tightens by one step on the side that holds an icon:
  // visual centering reads better since icons carry their own optical padding.
  xs: {
    paddingBlock: spacing['1'],
    paddingInlineStart: { default: spacing['2'], ':has(> svg:first-child)': spacing['1.5'] },
    paddingInlineEnd: { default: spacing['2'], ':has(> svg:last-child)': spacing['1.5'] },
    fontSize: fontSize.xs,
  },
  sm: {
    paddingBlock: spacing['1.5'],
    paddingInlineStart: { default: spacing['3'], ':has(> svg:first-child)': spacing['2.5'] },
    paddingInlineEnd: { default: spacing['3'], ':has(> svg:last-child)': spacing['2.5'] },
    fontSize: fontSize.sm,
  },
  md: {
    paddingBlock: spacing['2'],
    paddingInlineStart: { default: spacing['4'], ':has(> svg:first-child)': spacing['3'] },
    paddingInlineEnd: { default: spacing['4'], ':has(> svg:last-child)': spacing['3'] },
    fontSize: fontSize.base,
  },
  lg: {
    paddingBlock: spacing['2.5'],
    paddingInlineStart: { default: spacing['5'], ':has(> svg:first-child)': spacing['4'] },
    paddingInlineEnd: { default: spacing['5'], ':has(> svg:last-child)': spacing['4'] },
    fontSize: fontSize.md,
  },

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
