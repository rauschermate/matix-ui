'use client';

import { Drawer } from '@matix/components/drawer';
import { Button } from '@matix/components/button';

export function DrawerDefault() {
  return (
    <Drawer.Root>
      <Drawer.Trigger render={<Button variant="outline" />}>
        Open Drawer
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop />
        <Drawer.Popup>
          <Drawer.Title>Drawer Title</Drawer.Title>
          <Drawer.Description>
            Slides in from the right by default.
          </Drawer.Description>
          <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end' }}>
            <Drawer.Close render={<Button variant="ghost" size="sm" />}>
              Close
            </Drawer.Close>
          </div>
        </Drawer.Popup>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
export const DrawerDefaultCode = `import { Drawer } from '@matix/components/drawer';

<Drawer.Root>
  <Drawer.Trigger>Open Drawer</Drawer.Trigger>
  <Drawer.Portal>
    <Drawer.Backdrop />
    <Drawer.Popup>
      <Drawer.Title>Drawer Title</Drawer.Title>
      <Drawer.Description>
        Slides in from the right by default.
      </Drawer.Description>
      <Drawer.Close>Close</Drawer.Close>
    </Drawer.Popup>
  </Drawer.Portal>
</Drawer.Root>`;

export function DrawerSides() {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {(['left', 'right', 'top', 'bottom'] as const).map((side) => (
        <Drawer.Root key={side}>
          <Drawer.Trigger render={<Button variant="outline" size="sm" />}>
            {side.charAt(0).toUpperCase() + side.slice(1)}
          </Drawer.Trigger>
          <Drawer.Portal>
            <Drawer.Backdrop />
            <Drawer.Popup side={side}>
              <Drawer.Title>From {side}</Drawer.Title>
              <Drawer.Description>
                This drawer slides in from the {side}.
              </Drawer.Description>
              <div style={{ marginTop: 24 }}>
                <Drawer.Close render={<Button variant="ghost" size="sm" />}>
                  Close
                </Drawer.Close>
              </div>
            </Drawer.Popup>
          </Drawer.Portal>
        </Drawer.Root>
      ))}
    </div>
  );
}
export const DrawerSidesCode = `<Drawer.Root>
  <Drawer.Trigger>Open</Drawer.Trigger>
  <Drawer.Portal>
    <Drawer.Backdrop />
    <Drawer.Popup side="left">
      <Drawer.Title>From left</Drawer.Title>
    </Drawer.Popup>
  </Drawer.Portal>
</Drawer.Root>

// Supports side="left" | "right" | "top" | "bottom"`;
