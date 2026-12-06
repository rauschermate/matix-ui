export const TooltipDefaultCode = `import { Tooltip } from '@matixui/components/tooltip';
import { Button } from '@matixui/components/button';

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
