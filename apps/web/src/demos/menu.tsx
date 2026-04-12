'use client';

import { Menu } from '@matix/components/menu';
import { Button } from '@matix/components/button';

export function MenuDefault() {
  return (
    <Menu.Root>
      <Menu.Trigger render={<Button variant="outline" />}>
        Open Menu
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner>
          <Menu.Popup>
            <Menu.Item>Profile</Menu.Item>
            <Menu.Item>Settings</Menu.Item>
            <Menu.Item>Team</Menu.Item>
            <Menu.Separator />
            <Menu.Item>Log out</Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
export const MenuDefaultCode = `import { Menu } from '@matix/components/menu';
import { Button } from '@matix/components/button';

<Menu.Root>
  <Menu.Trigger>
    <Button variant="outline">Open Menu</Button>
  </Menu.Trigger>
  <Menu.Portal>
    <Menu.Positioner>
      <Menu.Popup>
        <Menu.Item>Profile</Menu.Item>
        <Menu.Item>Settings</Menu.Item>
        <Menu.Item>Team</Menu.Item>
        <Menu.Separator />
        <Menu.Item>Log out</Menu.Item>
      </Menu.Popup>
    </Menu.Positioner>
  </Menu.Portal>
</Menu.Root>`;
