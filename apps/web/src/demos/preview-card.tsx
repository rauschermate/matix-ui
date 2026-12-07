'use client';

import { PreviewCard } from '@matixui/components/preview-card';
import * as stylex from '@stylexjs/stylex';
import { styles } from './ai-citation.styles';

function GulfStreamCard() {
  return (
    <>
      <p {...stylex.props(styles.cardTitle)}>Gulf Stream</p>
      <p {...stylex.props(styles.cardText)}>
        A warm, swift ocean current that starts in the Gulf of Mexico and flows into the Atlantic.
      </p>
      <p {...stylex.props(styles.cardMeta)}>en.wikipedia.org</p>
    </>
  );
}

export function PreviewCardDefault() {
  return (
    <p {...stylex.props(styles.prose)}>
      The{' '}
      <PreviewCard.Root>
        <PreviewCard.Trigger href="https://en.wikipedia.org/wiki/Gulf_Stream">
          Gulf Stream
        </PreviewCard.Trigger>
        <PreviewCard.Portal>
          <PreviewCard.Positioner>
            <PreviewCard.Popup>
              <GulfStreamCard />
            </PreviewCard.Popup>
          </PreviewCard.Positioner>
        </PreviewCard.Portal>
      </PreviewCard.Root>{' '}
      keeps the winters of western Europe mild.
    </p>
  );
}

export function PreviewCardDelay() {
  return (
    <div {...stylex.props(styles.row)}>
      {[
        { label: 'Opens at once', delay: 0, closeDelay: 0 },
        { label: 'Default delay', delay: undefined, closeDelay: undefined },
        { label: 'Waits one second', delay: 1000, closeDelay: 500 },
      ].map((item) => (
        <PreviewCard.Root key={item.label}>
          <PreviewCard.Trigger
            href="https://en.wikipedia.org/wiki/Gulf_Stream"
            delay={item.delay}
            closeDelay={item.closeDelay}
          >
            {item.label}
          </PreviewCard.Trigger>
          <PreviewCard.Portal>
            <PreviewCard.Positioner>
              <PreviewCard.Popup>
                <GulfStreamCard />
              </PreviewCard.Popup>
            </PreviewCard.Positioner>
          </PreviewCard.Portal>
        </PreviewCard.Root>
      ))}
    </div>
  );
}

export function PreviewCardPlacement() {
  return (
    <div {...stylex.props(styles.row)}>
      {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
        <PreviewCard.Root key={side}>
          <PreviewCard.Trigger href="https://en.wikipedia.org/wiki/Gulf_Stream" delay={200}>
            {side}
          </PreviewCard.Trigger>
          <PreviewCard.Portal>
            <PreviewCard.Positioner side={side}>
              <PreviewCard.Popup arrow>
                <p {...stylex.props(styles.cardMeta)}>Opens on {side}</p>
              </PreviewCard.Popup>
            </PreviewCard.Positioner>
          </PreviewCard.Portal>
        </PreviewCard.Root>
      ))}
    </div>
  );
}
