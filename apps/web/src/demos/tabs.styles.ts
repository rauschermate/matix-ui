import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matix/tokens/spacing.stylex';

export const styles = stylex.create({
  panelText: { fontSize: 14, color: 'var(--fg-subtle)', paddingBlock: spacing['4'] },
  verticalText: { fontSize: 14, color: 'var(--fg-subtle)', margin: 0 },
});
