'use client';

import { Info } from 'lucide-react';
import { Tooltip } from '@matixui/components/tooltip';

/**
 * Info icon + tooltip. Shared by the controls panel and the colour scales.
 *
 * The trigger is a real button so it takes focus — Base UI opens the tooltip on
 * focus as well as hover, so this is the whole of keyboard access to the text.
 */
export function InfoTip({ label, text }: { label: string; text: string }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        render={
          <button type="button" aria-label={`About ${label}`} className="customize-control-info" />
        }
      >
        <Info size={13} aria-hidden="true" />
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="top" sideOffset={6}>
          <Tooltip.Popup>{text}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
