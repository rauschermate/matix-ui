import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { lineHeight } from '@matix/tokens/typography.stylex';

// Reproduces the legacy `.feature-card` footprint (globals.css) on top of
// Card's `ghost` variant, which leaves the base surface tokens (shadow,
// background image, backdrop blur) in place — clear those explicitly so the
// card reads as a plain bordered box under every theme.
export const styles = stylex.create({
  hero: {
    maxWidth: '800px',
    marginInline: 'auto',
    paddingBlock: '100px 80px',
    paddingInline: spacing['6'],
    textAlign: 'center',
  },
  heroBadge: {
    color: colors.fgSubtle,
    marginBottom: spacing['6'],
  },
  // Marketing display type sits above the component type scale, so the
  // headline and subtitle carry raw sizes instead of `fontSize` tokens.
  heroTitle: {
    fontSize: 'clamp(36px, 6vw, 60px)',
    fontWeight: '800',
    letterSpacing: '-0.04em',
    lineHeight: '1.1',
    textWrap: 'balance',
    marginBottom: spacing['5'],
  },
  heroSubtitle: {
    fontSize: '17px',
    color: colors.fgMuted,
    lineHeight: lineHeight.relaxed,
    maxWidth: '560px',
    marginBlock: `0 ${spacing['9']}`,
    marginInline: 'auto',
  },
  heroActions: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing['3'],
    marginBottom: spacing['6'],
  },
  heroInstall: {
    position: 'relative',
    display: 'inline-block',
    marginBottom: '80px',
  },
  // Leaves a 32px IconButton plus breathing room clear of the command text.
  heroInstallCode: {
    paddingBlock: spacing['2.5'],
    paddingInline: `${spacing['4']} ${spacing['14']}`,
    textAlign: 'left',
  },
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
