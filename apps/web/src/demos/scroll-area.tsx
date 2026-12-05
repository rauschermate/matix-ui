'use client';

import { ScrollArea } from '@matixui/components/scroll-area';
import * as stylex from '@stylexjs/stylex';
import { styles } from './scroll-area.styles';

export function ScrollAreaDefault() {
  return (
    <div {...stylex.props(styles.frame)}>
      <ScrollArea.Root>
        <ScrollArea.Viewport>
          <div {...stylex.props(styles.content)}>
            {Array.from({ length: 20 }, (_, i) => (
              <p key={i} {...stylex.props(styles.row)}>
                Item {i + 1}
              </p>
            ))}
          </div>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="vertical">
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </div>
  );
}
export const ScrollAreaDefaultCode = `import { ScrollArea } from '@matixui/components/scroll-area';

<ScrollArea.Root>
  <ScrollArea.Viewport>
    {items.map((item) => (
      <p key={item}>{item}</p>
    ))}
  </ScrollArea.Viewport>
  <ScrollArea.Scrollbar orientation="vertical">
    <ScrollArea.Thumb />
  </ScrollArea.Scrollbar>
</ScrollArea.Root>`;
