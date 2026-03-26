'use client';

import { AlertDialog } from '@matix/components/alert-dialog';
import { Button } from '@matix/components/button';

export function AlertDialogDefault() {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger>
        <Button variant="outline">Delete Account</Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop />
        <AlertDialog.Popup>
          <AlertDialog.Title>Are you absolutely sure?</AlertDialog.Title>
          <AlertDialog.Description>
            This action cannot be undone. This will permanently delete your account.
          </AlertDialog.Description>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
            <AlertDialog.Close>
              <Button variant="ghost" size="sm">Cancel</Button>
            </AlertDialog.Close>
            <AlertDialog.Close>
              <Button variant="solid" size="sm">Yes, delete</Button>
            </AlertDialog.Close>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
export const AlertDialogDefaultCode = `import { AlertDialog } from '@matix/components/alert-dialog';

<AlertDialog.Root>
  <AlertDialog.Trigger>Delete Account</AlertDialog.Trigger>
  <AlertDialog.Portal>
    <AlertDialog.Backdrop />
    <AlertDialog.Popup>
      <AlertDialog.Title>Are you absolutely sure?</AlertDialog.Title>
      <AlertDialog.Description>
        This action cannot be undone.
      </AlertDialog.Description>
      <AlertDialog.Close>Cancel</AlertDialog.Close>
      <AlertDialog.Close>Yes, delete</AlertDialog.Close>
    </AlertDialog.Popup>
  </AlertDialog.Portal>
</AlertDialog.Root>`;
