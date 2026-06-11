'use client';

import { ScrollArea } from '@matix/components/scroll-area';

export function ScrollAreaDefault() {
  return (
    <div
      style={{
        height: 200,
        width: 300,
        border: '1px solid var(--border)',
        borderRadius: 8,
        overflow: 'hidden',
      }}
    >
      <ScrollArea.Root>
        <ScrollArea.Viewport>
          <div style={{ padding: 16 }}>
            {Array.from({ length: 20 }, (_, i) => (
              <p
                key={i}
                style={{ fontSize: 13, padding: '6px 0', borderBottom: '1px solid var(--border)' }}
              >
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
