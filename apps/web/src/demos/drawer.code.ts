export const DrawerDefaultCode = `import { Drawer } from '@matixui/components/drawer';

<Drawer.Root>
  <Drawer.Trigger>Open drawer</Drawer.Trigger>
  <Drawer.Portal>
    <Drawer.Backdrop />
    <Drawer.Popup>
      <Drawer.Close />
      <Drawer.Title>Drawer title</Drawer.Title>
      <Drawer.Description>Slides in from the right by default.</Drawer.Description>
    </Drawer.Popup>
  </Drawer.Portal>
</Drawer.Root>`;

export const DrawerSidesCode = `<Drawer.Root>
  <Drawer.Trigger>Open</Drawer.Trigger>
  <Drawer.Portal>
    <Drawer.Backdrop />
    <Drawer.Popup side="left">
      <Drawer.Close />
      <Drawer.Title>From left</Drawer.Title>
    </Drawer.Popup>
  </Drawer.Portal>
</Drawer.Root>

// Supports side="left" | "right" | "top" | "bottom"`;
