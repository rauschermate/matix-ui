import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  hero: {
    maxWidth: '800px',
    marginInline: 'auto',
    paddingBlock: '100px 0',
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
  quickstart: {
    maxWidth: '720px',
    marginInline: 'auto',
    marginBottom: '72px',
    textAlign: 'left',
  },
  quickstartLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.fgMuted,
    textAlign: 'center',
    marginBlock: `0 ${spacing['3']}`,
  },
  quickstartPrompt: {
    position: 'relative',
  },
  // Leaves a 32px IconButton plus breathing room clear of the prompt text.
  quickstartCode: {
    paddingInlineEnd: spacing['14'],
  },
  footer: {
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
    paddingBlock: spacing['8'],
    paddingInline: spacing['6'],
    textAlign: 'center',
    fontSize: fontSize.sm,
    color: colors.fgMuted,
  },
  footerHeart: {
    display: 'inline-block',
    verticalAlign: '-2px',
    color: colors.destructive,
    fill: 'currentColor',
  },
  footerLink: {
    color: colors.fgBase,
    fontWeight: fontWeight.medium,
    textDecorationLine: { default: 'none', ':hover': 'underline' },
    textUnderlineOffset: '4px',
  },
});
