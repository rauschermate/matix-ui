'use client';

import { Kbd } from '@matix/components/kbd';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { spacing } from '@matix/tokens/spacing.stylex';

const styles = stylex.create({
  text: { fontSize: 14 },
  muted: { color: 'var(--fg-muted)' },
  mx: { marginInline: spacing['2'] },
});

export function KbdDefault() {
  return (
    <div {...stylex.props(layout.flex, layout.gap2, layout.items_center, styles.text)}>
      <Kbd>Ctrl</Kbd> + <Kbd>C</Kbd>
      <span {...stylex.props(styles.muted, styles.mx)}>to copy</span>
      <Kbd>Ctrl</Kbd> + <Kbd>V</Kbd>
      <span {...stylex.props(styles.muted)}>to paste</span>
    </div>
  );
}
export const KbdDefaultCode = `import { Kbd } from '@matix/components/kbd';

<Kbd>Ctrl</Kbd> + <Kbd>C</Kbd> to copy
<Kbd>Ctrl</Kbd> + <Kbd>V</Kbd> to paste`;
