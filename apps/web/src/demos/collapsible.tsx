'use client';

import { Collapsible } from '@matixui/components/collapsible';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { styles } from './collapsible.styles';

export function CollapsibleDefault() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW400)}>
      <Collapsible.Root>
        <div {...stylex.props(styles.header)}>
          <span {...stylex.props(styles.label)}>3 items tagged</span>
          <Collapsible.Trigger render={<Button variant="ghost" size="xs" />}>
            Toggle
          </Collapsible.Trigger>
        </div>
        <div {...stylex.props(styles.item, styles.itemGap)}>@matixui/components</div>
        <Collapsible.Panel>
          <div {...stylex.props(styles.item, styles.itemGap)}>@matixui/core</div>
          <div {...stylex.props(styles.item)}>@matixui/tokens</div>
        </Collapsible.Panel>
      </Collapsible.Root>
    </div>
  );
}
export const CollapsibleDefaultCode = `import { Collapsible } from '@matixui/components/collapsible';

<Collapsible.Root>
  <Collapsible.Trigger>Toggle</Collapsible.Trigger>
  <div>@matixui/components</div>
  <Collapsible.Panel>
    <div>@matixui/core</div>
    <div>@matixui/tokens</div>
  </Collapsible.Panel>
</Collapsible.Root>`;
