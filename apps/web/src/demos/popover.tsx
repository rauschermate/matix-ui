'use client';

import { Popover } from '@matix/components/popover';
import { Button } from '@matix/components/button';
import { Input } from '@matix/components/input';
import { Field } from '@matix/components/field';

export function PopoverDefault() {
  return (
    <Popover.Root>
      <Popover.Trigger render={<Button variant="outline" />}>
        Open popover
      </Popover.Trigger>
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
    </Popover.Root>
  );
}
export const PopoverDefaultCode = `import { Popover } from '@matix/components/popover';
import { Button } from '@matix/components/button';

<Popover.Root>
  <Popover.Trigger>
    <Button variant="outline">Open popover</Button>
  </Popover.Trigger>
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

export function PopoverWithArrow() {
  return (
    <Popover.Root>
      <Popover.Trigger render={<Button variant="outline" />}>
        With arrow
      </Popover.Trigger>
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
    </Popover.Root>
  );
}
export const PopoverWithArrowCode = `<Popover.Root>
  <Popover.Trigger>
    <Button variant="outline">With arrow</Button>
  </Popover.Trigger>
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

type Side = 'top' | 'right' | 'bottom' | 'left';

function SidePopover({ side }: { side: Side }) {
  return (
    <Popover.Root>
      <Popover.Trigger render={<Button variant="outline" />}>
        {side}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side={side} sideOffset={8}>
          <Popover.Popup>
            <Popover.Description>Opens on {side}</Popover.Description>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function PopoverPositions() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gap: 16,
        placeItems: 'center',
        padding: 48,
      }}
    >
      <SidePopover side="top" />
      <SidePopover side="right" />
      <SidePopover side="bottom" />
      <SidePopover side="left" />
    </div>
  );
}
export const PopoverPositionsCode = `<Popover.Root>
  <Popover.Trigger>
    <Button variant="outline">top</Button>
  </Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner side="top" sideOffset={8}>
      <Popover.Popup>
        <Popover.Description>Opens on top</Popover.Description>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>`;

export function PopoverWithForm() {
  return (
    <Popover.Root>
      <Popover.Trigger render={<Button variant="outline" />}>
        Edit profile
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8}>
          <Popover.Popup>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 260 }}>
              <div>
                <Popover.Title>Profile</Popover.Title>
                <Popover.Description>Update your display details.</Popover.Description>
              </div>
              <Field.Root>
                <Field.Label>Name</Field.Label>
                <Input defaultValue="Ada Lovelace" />
              </Field.Root>
              <Field.Root>
                <Field.Label>Handle</Field.Label>
                <Input defaultValue="@ada" />
              </Field.Root>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <Popover.Close render={<Button variant="ghost" size="sm" />}>
                  Cancel
                </Popover.Close>
                <Popover.Close render={<Button size="sm" />}>Save</Popover.Close>
              </div>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
export const PopoverWithFormCode = `<Popover.Root>
  <Popover.Trigger>
    <Button variant="outline">Edit profile</Button>
  </Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner sideOffset={8}>
      <Popover.Popup>
        <Popover.Title>Profile</Popover.Title>
        <Popover.Description>Update your display details.</Popover.Description>
        <Field.Root>
          <Field.Label>Name</Field.Label>
          <Input defaultValue="Ada Lovelace" />
        </Field.Root>
        <Popover.Close>
          <Button size="sm">Save</Button>
        </Popover.Close>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>`;
