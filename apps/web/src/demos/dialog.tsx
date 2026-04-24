'use client';

import { Dialog } from '@matix/components/dialog';
import { Button } from '@matix/components/button';
import { Input } from '@matix/components/input';

export function DialogDefault() {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<Button variant="outline" />}>
        Open Dialog
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup>
          <Dialog.Close />
          <Dialog.Title>Dialog Title</Dialog.Title>
          <Dialog.Description>
            This is a description of the dialog content.
          </Dialog.Description>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <Dialog.Close render={<Button variant="solid" size="sm" />}>
              Close
            </Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export const DialogDefaultCode = `import { Dialog } from '@matix/components/dialog';

<Dialog.Root>
  <Dialog.Trigger>Open Dialog</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Backdrop />
    <Dialog.Popup>
      <Dialog.Title>Dialog Title</Dialog.Title>
      <Dialog.Description>
        This is a description of the dialog content.
      </Dialog.Description>
      <Dialog.Close>Close</Dialog.Close>
    </Dialog.Popup>
  </Dialog.Portal>
</Dialog.Root>`;

export function DialogWithForm() {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<Button variant="outline" />}>
        Edit Profile
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup>
          <Dialog.Close />
          <Dialog.Title>Edit Profile</Dialog.Title>
          <Dialog.Description>Make changes to your profile here.</Dialog.Description>
          <form onSubmit={(e) => e.preventDefault()} style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Input placeholder="Name" />
              <Input placeholder="Email" type="email" />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <Dialog.Close render={<Button variant="ghost" size="sm" />}>
                Cancel
              </Dialog.Close>
              <Button type="submit" variant="solid" size="sm">Save</Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export const DialogWithFormCode = `<Dialog.Root>
  <Dialog.Trigger>Edit Profile</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Backdrop />
    <Dialog.Popup>
      <Dialog.Title>Edit Profile</Dialog.Title>
      <Dialog.Description>Make changes to your profile here.</Dialog.Description>
      <form>
        <Input placeholder="Name" />
        <Input placeholder="Email" type="email" />
        <Dialog.Close>Cancel</Dialog.Close>
        <Button type="submit">Save</Button>
      </form>
    </Dialog.Popup>
  </Dialog.Portal>
</Dialog.Root>`;
