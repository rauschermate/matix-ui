export const DialogDefaultCode = `import { Dialog } from '@matixui/components/dialog';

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

export const DialogWithFormCode = `<Dialog.Root>
  <Dialog.Trigger render={<Button variant="outline" />}>Edit Profile</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Backdrop />
    <Dialog.Popup>
      <Dialog.Close />
      <Dialog.Title>Edit Profile</Dialog.Title>
      <Dialog.Description>Make changes to your profile here.</Dialog.Description>
      <Form onSubmit={(e) => e.preventDefault()}>
        <Field label="Name">
          <Input placeholder="Ada Lovelace" />
        </Field>
        <Field label="Role">
          <Select options={roles} defaultValue="editor" />
        </Field>
        <div {...stylex.props(styles.footer)}>
          {/* With render, Close drops the corner X styles */}
          <Dialog.Close render={<Button variant="outline" size="sm" />}>Cancel</Dialog.Close>
          <Button type="submit" size="sm">Save</Button>
        </div>
      </Form>
    </Dialog.Popup>
  </Dialog.Portal>
</Dialog.Root>`;
