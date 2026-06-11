'use client';

import { Collapsible } from '@matix/components/collapsible';
import { Button } from '@matix/components/button';

export function CollapsibleDefault() {
  return (
    <div style={{ width: '100%', maxWidth: 400 }}>
      <Collapsible.Root>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: 14, fontWeight: 500 }}>3 items tagged</span>
          <Collapsible.Trigger render={<Button variant="ghost" size="xs" />}>
            Toggle
          </Collapsible.Trigger>
        </div>
        <div
          style={{
            padding: '8px 12px',
            border: '1px solid var(--border)',
            borderRadius: 6,
            fontSize: 13,
            marginBottom: 4,
          }}
        >
          @matix/components
        </div>
        <Collapsible.Panel>
          <div
            style={{
              padding: '8px 12px',
              border: '1px solid var(--border)',
              borderRadius: 6,
              fontSize: 13,
              marginBottom: 4,
            }}
          >
            @matix/core
          </div>
          <div
            style={{
              padding: '8px 12px',
              border: '1px solid var(--border)',
              borderRadius: 6,
              fontSize: 13,
            }}
          >
            @matix/tokens
          </div>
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
