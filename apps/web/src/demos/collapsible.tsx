'use client';

import { Collapsible } from '@matix/components/collapsible';
import { Button } from '@matix/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { spacing } from '@matix/tokens/spacing.stylex';

const styles = stylex.create({
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing['2'],
  },
  label: { fontSize: 14, fontWeight: 500 },
  item: {
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'var(--border)',
    borderRadius: 6,
    fontSize: 13,
  },
  itemGap: { marginBottom: spacing['1'] },
});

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
        <div {...stylex.props(styles.item, styles.itemGap)}>@matix/components</div>
        <Collapsible.Panel>
          <div {...stylex.props(styles.item, styles.itemGap)}>@matix/core</div>
          <div {...stylex.props(styles.item)}>@matix/tokens</div>
        </Collapsible.Panel>
      </Collapsible.Root>
    </div>
  );
}
export const CollapsibleDefaultCode = `import { Collapsible } from '@matix/components/collapsible';

<Collapsible.Root>
  <Collapsible.Trigger>Toggle</Collapsible.Trigger>
  <div>@matix/components</div>
  <Collapsible.Panel>
    <div>@matix/core</div>
    <div>@matix/tokens</div>
  </Collapsible.Panel>
</Collapsible.Root>`;
