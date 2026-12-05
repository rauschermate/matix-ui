'use client';

import { Kbd } from '@matixui/components/kbd';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { styles } from './kbd.styles';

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
export const KbdDefaultCode = `import { Kbd } from '@matixui/components/kbd';

<Kbd>Ctrl</Kbd> + <Kbd>C</Kbd> to copy
<Kbd>Ctrl</Kbd> + <Kbd>V</Kbd> to paste`;
