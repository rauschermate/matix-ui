import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

/**
 * The swatch card reads as a surface rather than the tooltip's inverted chip —
 * it carries a dozen rows of reference text, which is too much for the default
 * treatment. Tooltip is still the right primitive: it owns hover and focus,
 * keeps one card open at a time, and adds no focus management, which a popover
 * cannot do without its focus guards trapping Tab.
 */
export const scaleSx = stylex.create({
  card: {
    backgroundColor: surface.bg,
    color: colors.fgBase,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.lg,
    boxShadow: surface.shadow,
    padding: spacing['3'],
    maxWidth: '440px',
    fontWeight: 400,
  },
});
