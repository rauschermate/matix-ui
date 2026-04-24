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

type Side = 'top' | 'right' | 'bottom' | 'left';

function SideTooltip({ side }: { side: Side }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={<Button variant="outline" />}>
        {side}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side={side} sideOffset={8}>
          <Tooltip.Popup>On {side}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function TooltipPositions() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gap: 16,
        placeItems: 'center',
        padding: 48,
      }}
    >
      <SideTooltip side="top" />
      <SideTooltip side="right" />
      <SideTooltip side="bottom" />
      <SideTooltip side="left" />
    </div>
  );
}
export const TooltipPositionsCode = `<Tooltip.Root>
  <Tooltip.Trigger>
    <Button variant="outline">top</Button>
  </Tooltip.Trigger>
  <Tooltip.Portal>
    <Tooltip.Positioner side="top" sideOffset={8}>
      <Tooltip.Popup>On top</Tooltip.Popup>
    </Tooltip.Positioner>
  </Tooltip.Portal>
</Tooltip.Root>`;

export function TooltipNoArrow() {
  return (
    <div style={{ display: 'flex', gap: 16 }}>
      <Tooltip.Root>
        <Tooltip.Trigger render={<Button variant="outline" />}>
          Without arrow
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner sideOffset={6}>
            <Tooltip.Popup arrow={false}>Clean label tooltip</Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </div>
  );
}
export const TooltipNoArrowCode = `<Tooltip.Root>
  <Tooltip.Trigger>
    <Button variant="outline">Without arrow</Button>
  </Tooltip.Trigger>
  <Tooltip.Portal>
    <Tooltip.Positioner sideOffset={6}>
      <Tooltip.Popup arrow={false}>Clean label tooltip</Tooltip.Popup>
    </Tooltip.Positioner>
  </Tooltip.Portal>
</Tooltip.Root>`;
