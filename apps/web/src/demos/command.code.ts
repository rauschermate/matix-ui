export const CommandDefaultCode = `import { Command } from '@matixui/components/command';
import { Kbd } from '@matixui/components/kbd';
import { CircleDot, Inbox, Settings, SquarePen, UserRound } from 'lucide-react';

const actions = [
  {
    value: 'Issue',
    items: [
      { value: 'new', label: 'Create new issue', icon: <SquarePen size="1em" />, keys: ['C'] },
      { value: 'status', label: 'Change status…', icon: <CircleDot size="1em" />, keys: ['S'] },
      { value: 'assign', label: 'Assign to…', icon: <UserRound size="1em" />, keys: ['A'] },
    ],
  },
  {
    value: 'Navigation',
    items: [
      { value: 'inbox', label: 'Go to Inbox', icon: <Inbox size="1em" /> },
      { value: 'settings', label: 'Open settings', icon: <Settings size="1em" />, keys: ['⌘', ','] },
    ],
  },
];

<Command.Root items={actions}>
  <Command.Input aria-label="Search commands" placeholder="Type a command or search…" />
  <Command.Empty>No results</Command.Empty>
  <Command.List>
    {(group) => (
      <Command.Group key={group.value} items={group.items}>
        <Command.GroupLabel>{group.value}</Command.GroupLabel>
        <Command.Collection>
          {(action) => (
            <Command.Item
              key={action.value}
              value={action}
              icon={action.icon}
              shortcut={action.keys && <Kbd.Group keys={action.keys} />}
              onClick={() => run(action)}
            >
              {action.label}
            </Command.Item>
          )}
        </Command.Collection>
      </Command.Group>
    )}
  </Command.List>
</Command.Root>`;

export const CommandDialogCode = `const [open, setOpen] = useState(false);

useEffect(() => {
  function onKeyDown(event: KeyboardEvent) {
    if (event.key.toLowerCase() === 'j' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      setOpen((value) => !value);
    }
  }
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
}, []);

<Button variant="outline" onClick={() => setOpen(true)}>
  Open command menu <Kbd.Group keys={['⌘', 'J']} label="Command J" />
</Button>
<Command.Dialog open={open} onOpenChange={setOpen}>
  <Command.Root items={actions}>
    <Command.Input aria-label="Search commands" placeholder="Type a command or search…" />
    <Command.Empty>No results</Command.Empty>
    <Command.List>
      {(group) => (
        <Command.Group key={group.value} items={group.items}>
          <Command.GroupLabel>{group.value}</Command.GroupLabel>
          <Command.Collection>
            {(action) => (
              <Command.Item
                key={action.value}
                value={action}
                icon={action.icon}
                shortcut={action.keys && <Kbd.Group keys={action.keys} />}
                onClick={() => {
                  run(action);
                  setOpen(false);
                }}
              >
                {action.label}
              </Command.Item>
            )}
          </Command.Collection>
        </Command.Group>
      )}
    </Command.List>
  </Command.Root>
</Command.Dialog>`;

export const CommandPickerCode = `import * as stylex from '@stylexjs/stylex';
import { Command } from '@matixui/components/command';
import { Popover } from '@matixui/components/popover';
import { Button } from '@matixui/components/button';
import { Check } from 'lucide-react';

const styles = stylex.create({
  picker: { width: '240px', padding: '0px', overflow: 'hidden' },
});

const [open, setOpen] = useState(false);
const [status, setStatus] = useState(statuses[2]);

<Popover.Root open={open} onOpenChange={setOpen}>
  <Popover.Trigger render={<Button variant="outline" />}>
    {status.icon}
    {status.label}
  </Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner sideOffset={4} align="start">
      <Popover.Popup sx={styles.picker} aria-label="Change status">
        <Command.Root items={statuses}>
          <Command.Input aria-label="Change status" placeholder="Change status…" />
          <Command.Empty>No status found</Command.Empty>
          <Command.List>
            {(item) => (
              <Command.Item
                key={item.value}
                value={item}
                icon={item.icon}
                shortcut={item.value === status.value ? <Check size="1em" aria-label="Current" /> : undefined}
                onClick={() => {
                  setStatus(item);
                  setOpen(false);
                }}
              >
                {item.label}
              </Command.Item>
            )}
          </Command.List>
        </Command.Root>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>`;
