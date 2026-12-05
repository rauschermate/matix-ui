'use client';

import { useState } from 'react';
import { Menu } from '@matixui/components/menu';
import { Button } from '@matixui/components/button';

export function MenuDefault() {
  return (
    <Menu.Root>
      <Menu.Trigger render={<Button variant="outline" />}>Open menu</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner>
          <Menu.Popup>
            <Menu.Item>Profile</Menu.Item>
            <Menu.Item>Settings</Menu.Item>
            <Menu.Item>Team</Menu.Item>
            <Menu.Separator />
            <Menu.Item destructive>Log out</Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
export const MenuDefaultCode = `import { Menu } from '@matixui/components/menu';
import { Button } from '@matixui/components/button';

<Menu.Root>
  <Menu.Trigger render={<Button variant="outline" />}>Open menu</Menu.Trigger>
  <Menu.Portal>
    <Menu.Positioner>
      <Menu.Popup>
        <Menu.Item>Profile</Menu.Item>
        <Menu.Item>Settings</Menu.Item>
        <Menu.Item>Team</Menu.Item>
        <Menu.Separator />
        <Menu.Item destructive>Log out</Menu.Item>
      </Menu.Popup>
    </Menu.Positioner>
  </Menu.Portal>
</Menu.Root>`;

export function MenuGrouped() {
  return (
    <Menu.Root>
      <Menu.Trigger render={<Button variant="outline" />}>Account</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner>
          <Menu.Popup>
            <Menu.Group>
              <Menu.GroupLabel>My account</Menu.GroupLabel>
              <Menu.Item>Profile</Menu.Item>
              <Menu.Item>Billing</Menu.Item>
            </Menu.Group>
            <Menu.Separator />
            <Menu.Group>
              <Menu.GroupLabel>Team</Menu.GroupLabel>
              <Menu.Item>Invite members</Menu.Item>
              <Menu.Item disabled>Create workspace</Menu.Item>
            </Menu.Group>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
export const MenuGroupedCode = `<Menu.Root>
  <Menu.Trigger render={<Button variant="outline" />}>Account</Menu.Trigger>
  <Menu.Portal>
    <Menu.Positioner>
      <Menu.Popup>
        <Menu.Group>
          <Menu.GroupLabel>My account</Menu.GroupLabel>
          <Menu.Item>Profile</Menu.Item>
          <Menu.Item>Billing</Menu.Item>
        </Menu.Group>
        <Menu.Separator />
        <Menu.Group>
          <Menu.GroupLabel>Team</Menu.GroupLabel>
          <Menu.Item>Invite members</Menu.Item>
          <Menu.Item disabled>Create workspace</Menu.Item>
        </Menu.Group>
      </Menu.Popup>
    </Menu.Positioner>
  </Menu.Portal>
</Menu.Root>`;

export function MenuCheckboxes() {
  const [bookmarks, setBookmarks] = useState(true);
  const [fullUrls, setFullUrls] = useState(false);
  const [activity, setActivity] = useState(true);

  return (
    <Menu.Root>
      <Menu.Trigger render={<Button variant="outline" />}>View options</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner>
          <Menu.Popup>
            <Menu.Group>
              <Menu.GroupLabel>Show</Menu.GroupLabel>
              <Menu.CheckboxItem checked={bookmarks} onCheckedChange={setBookmarks}>
                <Menu.CheckboxItemIndicator />
                Bookmarks
              </Menu.CheckboxItem>
              <Menu.CheckboxItem checked={fullUrls} onCheckedChange={setFullUrls}>
                <Menu.CheckboxItemIndicator />
                Full URLs
              </Menu.CheckboxItem>
              <Menu.CheckboxItem checked={activity} onCheckedChange={setActivity}>
                <Menu.CheckboxItemIndicator />
                Activity log
              </Menu.CheckboxItem>
            </Menu.Group>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
export const MenuCheckboxesCode = `const [bookmarks, setBookmarks] = useState(true);

<Menu.Root>
  <Menu.Trigger render={<Button variant="outline" />}>View options</Menu.Trigger>
  <Menu.Portal>
    <Menu.Positioner>
      <Menu.Popup>
        <Menu.Group>
          <Menu.GroupLabel>Show</Menu.GroupLabel>
          <Menu.CheckboxItem checked={bookmarks} onCheckedChange={setBookmarks}>
            <Menu.CheckboxItemIndicator />
            Bookmarks
          </Menu.CheckboxItem>
        </Menu.Group>
      </Menu.Popup>
    </Menu.Positioner>
  </Menu.Portal>
</Menu.Root>`;

export function MenuRadios() {
  const [position, setPosition] = useState('bottom');

  return (
    <Menu.Root>
      <Menu.Trigger render={<Button variant="outline" />}>Panel position</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner>
          <Menu.Popup>
            <Menu.Group>
              <Menu.GroupLabel>Position</Menu.GroupLabel>
              <Menu.RadioGroup value={position} onValueChange={setPosition}>
                <Menu.RadioItem value="top">
                  <Menu.RadioItemIndicator />
                  Top
                </Menu.RadioItem>
                <Menu.RadioItem value="right">
                  <Menu.RadioItemIndicator />
                  Right
                </Menu.RadioItem>
                <Menu.RadioItem value="bottom">
                  <Menu.RadioItemIndicator />
                  Bottom
                </Menu.RadioItem>
                <Menu.RadioItem value="left">
                  <Menu.RadioItemIndicator />
                  Left
                </Menu.RadioItem>
              </Menu.RadioGroup>
            </Menu.Group>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
export const MenuRadiosCode = `const [position, setPosition] = useState('bottom');

<Menu.Root>
  <Menu.Trigger render={<Button variant="outline" />}>Panel position</Menu.Trigger>
  <Menu.Portal>
    <Menu.Positioner>
      <Menu.Popup>
        <Menu.Group>
          <Menu.GroupLabel>Position</Menu.GroupLabel>
          <Menu.RadioGroup value={position} onValueChange={setPosition}>
            <Menu.RadioItem value="top">
              <Menu.RadioItemIndicator />
              Top
            </Menu.RadioItem>
            <Menu.RadioItem value="bottom">
              <Menu.RadioItemIndicator />
              Bottom
            </Menu.RadioItem>
          </Menu.RadioGroup>
        </Menu.Group>
      </Menu.Popup>
    </Menu.Positioner>
  </Menu.Portal>
</Menu.Root>`;
