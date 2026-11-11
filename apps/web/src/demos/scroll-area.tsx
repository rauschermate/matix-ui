'use client';

import { ScrollArea } from '@matix/components/scroll-area';
import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matix/tokens/spacing.stylex';

const styles = stylex.create({
  frame: {
    height: 200,
    width: 300,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'var(--border)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  content: { padding: spacing['4'] },
  row: {
    fontSize: 13,
    paddingBlock: spacing['1.5'],
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: 'var(--border)',
  },
});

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
export const ScrollAreaDefaultCode = `import { ScrollArea } from '@matix/components/scroll-area';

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
