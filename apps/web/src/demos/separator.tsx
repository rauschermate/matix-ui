'use client';

import { Separator } from '@matixui/components/separator';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { styles } from './separator.styles';

export function SeparatorDefault() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW400)}>
      <div {...stylex.props(styles.text)}>
        <p {...stylex.props(styles.above)}>Content above</p>
        <Separator />
        <p {...stylex.props(styles.below)}>Content below</p>
      </div>
    </div>
  );
}
export const SeparatorDefaultCode = `import { Separator } from '@matixui/components/separator';

<p>Content above</p>
<Separator />
<p>Content below</p>`;
