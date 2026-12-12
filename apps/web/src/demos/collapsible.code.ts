export const CollapsibleDefaultCode = `import { Collapsible } from '@matixui/components/collapsible';

<Collapsible.Root>
  <Collapsible.Trigger>Toggle</Collapsible.Trigger>
  <div>@matixui/components</div>
  <Collapsible.Panel>
    <div>@matixui/core</div>
    <div>@matixui/tokens</div>
  </Collapsible.Panel>
</Collapsible.Root>`;

export const CollapsibleIndicatorCode = `import * as stylex from '@stylexjs/stylex';
import { Collapsible } from '@matixui/components/collapsible';

const styles = stylex.create({
  sectionTrigger: { width: '100%' },
});

<Collapsible.Root>
  <Collapsible.Trigger indicator sx={styles.sectionTrigger}>
    Projects
  </Collapsible.Trigger>
  <Collapsible.Panel>
    <div>Website relaunch</div>
    <div>Mobile app</div>
  </Collapsible.Panel>
</Collapsible.Root>`;
