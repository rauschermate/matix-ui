'use client';

import { Tooltip } from '@matix/components/tooltip';
import { Button } from '@matix/components/button';

export function TooltipDefault() {
  return (
    <div style={{ display: 'flex', gap: 16 }}>
      <Tooltip.Root>
        <Tooltip.Trigger render={<Button variant="outline" />}>
          Hover me
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner>
            <Tooltip.Popup>This is a tooltip</Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </div>
  );
}
export const TooltipDefaultCode = `import { Tooltip } from '@matix/components/tooltip';
import { Button } from '@matix/components/button';

<Tooltip.Root>
  <Tooltip.Trigger>
    <Button variant="outline">Hover me</Button>
  </Tooltip.Trigger>
  <Tooltip.Portal>
    <Tooltip.Positioner>
      <Tooltip.Popup>This is a tooltip</Tooltip.Popup>
    </Tooltip.Positioner>
  </Tooltip.Portal>
</Tooltip.Root>`;
