import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matix/tokens/hooks.stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  wrapper: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    width: '100%',
  },

  base: {
    display: 'block',
    width: '100%',
    fontFamily: 'inherit',
    fontWeight: fontWeight.normal,
    backgroundColor: colors.bgBase,
    // Theme-driven hooks — themes set --mtx-field-* on :root[data-theme="..."].
    backgroundImage: `var(${hooks.fieldImage}, none)`,
    backdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    WebkitBackdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    color: colors.fgBase,
    borderWidth: `var(${hooks.fieldBorderWidth}, 1px)`,
    borderStyle: 'solid',
    borderColor: {
      default: `var(${hooks.fieldBorderColor}, ${String(colors.border)})`,
      ':hover': colors.borderFocus,
      ':focus': colors.borderFocus,
    },
    borderRadius: radii.md,
    outline: 'none',
    appearance: 'none',
    boxSizing: 'border-box',
    '::placeholder': {
      color: colors.fgMuted,
    },
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
      backgroundColor: colors.bgSubtle,
    },
    // Focus ring color flows through `${hooks.fieldRing}` (default borderFocus);
    // the `invalid` style recolors it to destructive without restating geometry.
    boxShadow: {
      default: `var(${hooks.fieldShadow}, none)`,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px var(${hooks.fieldRing}, ${String(colors.borderFocus)})`,
    },
  },

  // Sizes
  sm: {
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['2.5'],
    fontSize: fontSize.sm,
    ':focus-visible': {
      boxShadow: `0 0 0 1px ${String(colors.bgBase)}, 0 0 0 2px var(${hooks.fieldRing}, ${String(colors.borderFocus)})`,
    },
  },
  md: {
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
  },
  lg: {
    paddingBlock: spacing['2.5'],
    paddingInline: spacing['4'],
    fontSize: fontSize.md,
  },

  // Adornment padding adjustments
  withPrefix: {
    paddingInlineStart: spacing['7'],
  },
  withSuffix: {
    paddingInlineEnd: spacing['8'],
  },

  // Adornment containers
  adornment: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: colors.fgMuted,
    pointerEvents: 'none',
    userSelect: 'none',
  },
  prefixAdornment: {
    insetInlineStart: spacing['2.5'],
  },
  suffixAdornment: {
    insetInlineEnd: spacing['2'],
  },

  // Invalid state — red border, and a red focus ring via the ring-color hook.
  // Recoloring the hook (not the box-shadow) keeps the ring geometry defined
  // once in `base`/`sm` and works for every size without a per-size override.
  invalid: {
    borderColor: {
      default: colors.destructive,
      ':focus': colors.destructive,
      ':hover': colors.destructive,
    },
    [hooks.fieldRing]: colors.destructive,
  },
});
