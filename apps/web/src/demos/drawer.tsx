'use client';

import { Drawer } from '@matixui/components/drawer';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function DrawerDefault() {
  return (
    <Drawer.Root>
      <Drawer.Trigger render={<Button variant="outline" />}>Open drawer</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop />
        <Drawer.Popup>
          <Drawer.Close />
          <Drawer.Title>Drawer title</Drawer.Title>
          <Drawer.Description>Slides in from the right by default.</Drawer.Description>
        </Drawer.Popup>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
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

export function DrawerSides() {
  return (
    <div {...stylex.props(layout.flex, layout.gap2, layout.wrap)}>
      {(['left', 'right', 'top', 'bottom'] as const).map((side) => (
        <Drawer.Root key={side}>
          <Drawer.Trigger render={<Button variant="outline" size="sm" />}>
            {side.charAt(0).toUpperCase() + side.slice(1)}
          </Drawer.Trigger>
          <Drawer.Portal>
            <Drawer.Backdrop />
            <Drawer.Popup side={side}>
              <Drawer.Close />
              <Drawer.Title>From {side}</Drawer.Title>
              <Drawer.Description>This drawer slides in from the {side}.</Drawer.Description>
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
      <Drawer.Close />
      <Drawer.Title>From left</Drawer.Title>
    </Drawer.Popup>
  </Drawer.Portal>
</Drawer.Root>

// Supports side="left" | "right" | "top" | "bottom"`;
