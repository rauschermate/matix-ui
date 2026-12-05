import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  text: { fontSize: 14 },
  muted: { color: 'var(--fg-muted)' },
  mx: { marginInline: spacing['2'] },
});
