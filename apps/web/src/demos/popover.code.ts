export const PopoverDefaultCode = `import { Popover } from '@matixui/components/popover';
import { Button } from '@matixui/components/button';

<Popover.Root>
  <Popover.Trigger render={<Button variant="outline" />}>Open popover</Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner sideOffset={8}>
      <Popover.Popup>
        <Popover.Title>Dimensions</Popover.Title>
        <Popover.Description>
          Set the dimensions for the layer.
        </Popover.Description>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>`;

export const PopoverWithArrowCode = `<Popover.Root>
  <Popover.Trigger render={<Button variant="outline" />}>With arrow</Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner sideOffset={8}>
      <Popover.Popup arrow>
        <Popover.Title>Pointer</Popover.Title>
        <Popover.Description>
          Pass arrow to show a directional pointer.
        </Popover.Description>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>`;

export const PopoverPositionsCode = `<Popover.Root>
  <Popover.Trigger render={<Button variant="outline" />}>top</Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner side="top" sideOffset={8}>
      <Popover.Popup>
        <Popover.Description>Opens on top</Popover.Description>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>`;

export const PopoverWithFormCode = `import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

const styles = stylex.create({
  actions: { display: 'flex', justifyContent: 'flex-end', gap: spacing['2'] },
});

<Popover.Root>
  <Popover.Trigger render={<Button variant="outline" />}>Edit profile</Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner sideOffset={8}>
      <Popover.Popup>
        <Popover.Title>Profile</Popover.Title>
        <Popover.Description>Update your display details.</Popover.Description>
        <Field label="Name">
          <Input defaultValue="Ada Lovelace" />
        </Field>
        <div {...stylex.props(styles.actions)}>
          <Popover.Close render={<Button variant="ghost" size="sm" />}>Cancel</Popover.Close>
          <Popover.Close render={<Button size="sm" />}>Save</Popover.Close>
        </div>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>`;
