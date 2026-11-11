'use client';

import { Separator } from '@matix/components/separator';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { spacing } from '@matix/tokens/spacing.stylex';

const styles = stylex.create({
  text: { fontSize: 14 },
  above: { marginBottom: spacing['3'] },
  below: { marginTop: spacing['3'] },
});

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
export const SeparatorDefaultCode = `import { Separator } from '@matix/components/separator';

<p>Content above</p>
<Separator />
<p>Content below</p>`;
