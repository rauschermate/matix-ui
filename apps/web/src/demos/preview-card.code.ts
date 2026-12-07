export const PreviewCardDefaultCode = `import { PreviewCard } from '@matixui/components/preview-card';

<p>
  The{' '}
  <PreviewCard.Root>
    <PreviewCard.Trigger href="https://en.wikipedia.org/wiki/Gulf_Stream">
      Gulf Stream
    </PreviewCard.Trigger>
    <PreviewCard.Portal>
      <PreviewCard.Positioner>
        <PreviewCard.Popup>
          <p>Gulf Stream</p>
          <p>A warm, swift ocean current that starts in the Gulf of Mexico…</p>
        </PreviewCard.Popup>
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  </PreviewCard.Root>{' '}
  keeps the winters of western Europe mild.
</p>`;

export const PreviewCardDelayCode = `<PreviewCard.Trigger href={href} delay={0} closeDelay={0}>
  Opens at once
</PreviewCard.Trigger>

<PreviewCard.Trigger href={href}>Default delay</PreviewCard.Trigger>

<PreviewCard.Trigger href={href} delay={1000} closeDelay={500}>
  Waits one second
</PreviewCard.Trigger>`;

export const PreviewCardPlacementCode = `<PreviewCard.Root>
  <PreviewCard.Trigger href={href}>top</PreviewCard.Trigger>
  <PreviewCard.Portal>
    <PreviewCard.Positioner side="top">
      <PreviewCard.Popup arrow>Opens on top</PreviewCard.Popup>
    </PreviewCard.Positioner>
  </PreviewCard.Portal>
</PreviewCard.Root>`;
