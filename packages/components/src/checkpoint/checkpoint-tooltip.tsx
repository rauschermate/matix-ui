'use client';

import type { ReactElement, ReactNode } from 'react';
import { Tooltip } from '../tooltip/tooltip';

export function CheckpointTooltip({
  tooltip,
  children,
}: {
  tooltip: ReactNode;
  children: ReactElement;
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={children} />
      <Tooltip.Portal>
        <Tooltip.Positioner sideOffset={6}>
          <Tooltip.Popup>{tooltip}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
