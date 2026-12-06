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
