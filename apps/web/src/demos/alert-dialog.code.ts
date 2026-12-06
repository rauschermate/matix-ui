export const AlertDialogDefaultCode = `import { AlertDialog } from '@matixui/components/alert-dialog';

<AlertDialog.Root>
  <AlertDialog.Trigger render={<Button variant="outline" />}>
    Delete Account
  </AlertDialog.Trigger>
  <AlertDialog.Portal>
    <AlertDialog.Backdrop />
    <AlertDialog.Popup>
      <AlertDialog.Close />
      <AlertDialog.Title>Are you absolutely sure?</AlertDialog.Title>
      <AlertDialog.Description>
        This action cannot be undone.
      </AlertDialog.Description>
      <AlertDialog.Actions>
        <AlertDialog.Close render={<Button variant="ghost" />}>Cancel</AlertDialog.Close>
        <AlertDialog.Close render={<Button variant="destructive" />}>
          Yes, delete
        </AlertDialog.Close>
      </AlertDialog.Actions>
    </AlertDialog.Popup>
  </AlertDialog.Portal>
</AlertDialog.Root>`;
