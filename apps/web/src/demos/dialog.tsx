'use client';

import { Dialog } from '@matix/components/dialog';
import { Button } from '@matix/components/button';
import { Input } from '@matix/components/input';
import { Form } from '@matix/components/form';

export function DialogDefault() {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<Button variant="outline" />}>Open Dialog</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup>
          <Dialog.Close />
          <Dialog.Title>Dialog Title</Dialog.Title>
          <Dialog.Description>This is a description of the dialog content.</Dialog.Description>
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
      <Dialog.Close />
      <Dialog.Title>Dialog Title</Dialog.Title>
      <Dialog.Description>
        This is a description of the dialog content.
      </Dialog.Description>
    </Dialog.Popup>
  </Dialog.Portal>
</Dialog.Root>`;

export function DialogWithForm() {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<Button variant="outline" />}>Edit Profile</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup>
          <Dialog.Close />
          <Dialog.Title>Edit Profile</Dialog.Title>
          <Dialog.Description>Make changes to your profile here.</Dialog.Description>
          <Form onSubmit={(e) => e.preventDefault()}>
            <Input placeholder="Name" />
            <Input placeholder="Email" type="email" />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button type="submit" variant="solid" size="sm">
                Save
              </Button>
            </div>
          </Form>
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
      <Form onSubmit={(e) => e.preventDefault()}>
        <Input placeholder="Name" />
        <Input placeholder="Email" type="email" />
        <Button type="submit">Save</Button>
      </Form>
    </Dialog.Popup>
  </Dialog.Portal>
</Dialog.Root>`;
