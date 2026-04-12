'use client';

import { Popover } from '@matix/components/popover';
import { Button } from '@matix/components/button';

export function PopoverDefault() {
  return (
    <Popover.Root>
      <Popover.Trigger render={<Button variant="outline" />}>
        Open Popover
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner>
          <Popover.Popup>
            <div style={{ padding: 16, maxWidth: 280 }}>
              <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Dimensions</p>
              <p style={{ fontSize: 13, color: 'var(--fg-subtle)' }}>
                Set the dimensions for the layer.
              </p>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
export const PopoverDefaultCode = `import { Popover } from '@matix/components/popover';
import { Button } from '@matix/components/button';

<Popover.Root>
  <Popover.Trigger>
    <Button variant="outline">Open Popover</Button>
  </Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner>
      <Popover.Popup>
        <p>Set the dimensions for the layer.</p>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>`;
