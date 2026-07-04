import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  base: {
    display: 'block',
    width: '100%',
    fontFamily: 'inherit',
    fontWeight: fontWeight.normal,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    backgroundColor: colors.bgBase,
    // Theme-driven hooks — themes set --mtx-field-* on :root[data-theme="..."].
    backgroundImage: 'var(--mtx-field-image, none)',
    backdropFilter: 'var(--mtx-field-backdrop-filter, none)',
    WebkitBackdropFilter: 'var(--mtx-field-backdrop-filter, none)',
    color: colors.fgBase,
    borderWidth: 'var(--mtx-field-border-width, 1px)',
    borderStyle: 'solid',
    borderColor: {
      default: `var(--mtx-field-border-color, ${String(colors.border)})`,
      ':hover': colors.borderFocus,
      ':focus': colors.borderFocus,
    },
    borderRadius: radii.md,
    outline: 'none',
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
    boxShadow: {
      default: 'var(--mtx-field-shadow, none)',
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

  autoResize: {
    resize: 'none',
    overflow: 'hidden',
    fieldSizing: 'content' as never, // CSS field-sizing: content for auto-grow
  },

  invalid: {
    borderColor: {
      default: colors.destructive,
      ':focus': colors.destructive,
      ':hover': colors.destructive,
    },
    // Match the focus ring to the error color (overrides the borderFocus ring).
    // `default` restates base's resting shadow — a conditions object without a
    // `default` key nullifies base's `boxShadow.default` (var(--mtx-field-shadow)).
    boxShadow: {
      default: 'var(--mtx-field-shadow, none)',
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.destructive)}`,
    },
  },
});
