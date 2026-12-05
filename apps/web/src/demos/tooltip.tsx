'use client';

import { Tooltip } from '@matixui/components/tooltip';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function TooltipDefault() {
  return (
    <div {...stylex.props(layout.flex, layout.gap4)}>
      <Tooltip.Root>
        <Tooltip.Trigger render={<Button variant="outline" />}>Hover me</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner>
            <Tooltip.Popup>This is a tooltip</Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </div>
  );
}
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

type Side = 'top' | 'right' | 'bottom' | 'left';

function SideTooltip({ side }: { side: Side }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={<Button variant="outline" />}>{side}</Tooltip.Trigger>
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
    <div {...stylex.props(layout.positions)}>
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
    <div {...stylex.props(layout.flex, layout.gap4)}>
      <Tooltip.Root>
        <Tooltip.Trigger render={<Button variant="outline" />}>Without arrow</Tooltip.Trigger>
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
