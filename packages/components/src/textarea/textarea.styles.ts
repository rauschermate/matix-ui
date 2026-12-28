import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  base: {
    display: 'block',
    width: '100%',
    fontFamily: 'inherit',
    fontWeight: fontWeight.normal,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    backgroundColor: `var(${hooks.fieldBg}, ${String(colors.bgBase)})`,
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
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    appearance: 'none',
    boxSizing: 'border-box',
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    resize: 'vertical',
    minHeight: '80px',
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

  // Without field-sizing support the box stays fixed, so it must keep scroll and resize.
  autoResize: {
    resize: { default: null, '@supports (field-sizing: content)': 'none' },
    overflow: { default: null, '@supports (field-sizing: content)': 'hidden' },
    fieldSizing: 'content' as never,
  },

  // Invalid state — red border, and a red focus ring by recoloring the ring hook
  // (geometry stays defined once in `base`; no box-shadow override needed).
  invalid: {
    borderColor: {
      default: colors.destructive,
      ':focus': colors.destructive,
      ':hover': colors.destructive,
    },
    // A literal name: the package build does not resolve `[hooks.fieldRing]` as a property.
    '--mtx-field-ring': colors.destructive,
  },
});
