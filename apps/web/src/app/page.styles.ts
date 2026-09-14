import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';

// Reproduces the legacy `.feature-card` footprint (globals.css) on top of
// Card's `ghost` variant, which leaves the base surface tokens (shadow,
// background image, backdrop blur) in place — clear those explicitly so the
// card reads as a plain bordered box under every theme.
export const styles = stylex.create({
  featureCard: {
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    backdropFilter: 'none',
    WebkitBackdropFilter: 'none',
    boxShadow: 'none',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: {
      default: colors.border,
      ':hover': colors.fgMuted,
    },
    borderRadius: radii.lg,
    transitionProperty: 'border-color',
    transitionDuration: '150ms',
  },
  featureCardBody: {
    paddingBlock: spacing['6'],
    paddingInline: spacing['6'],
  },
  featureCardTitle: {
    marginBottom: spacing['2'],
  },
});
