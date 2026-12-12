'use client';

import { useEffect, useState, type ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import {
  Check,
  Circle,
  CircleCheck,
  CircleDashed,
  CircleDot,
  CircleX,
  Copy,
  Inbox,
  Link2,
  Moon,
  Settings,
  SignalHigh,
  SquarePen,
  UserRound,
} from 'lucide-react';
import { Command } from '@matixui/components/command';
import { Popover } from '@matixui/components/popover';
import { Button } from '@matixui/components/button';
import { Kbd } from '@matixui/components/kbd';
import { styles } from './command.styles';

interface Action {
  value: string;
  label: string;
  icon: ReactNode;
  keys?: string[];
}

interface ActionGroup {
  value: string;
  items: Action[];
}

const icon = { size: '1em' } as const;

const actions: ActionGroup[] = [
  {
    value: 'Issue',
    items: [
      { value: 'new', label: 'Create new issue', icon: <SquarePen {...icon} />, keys: ['C'] },
      { value: 'status', label: 'Change status…', icon: <CircleDot {...icon} />, keys: ['S'] },
      { value: 'assign', label: 'Assign to…', icon: <UserRound {...icon} />, keys: ['A'] },
      { value: 'priority', label: 'Change priority…', icon: <SignalHigh {...icon} />, keys: ['P'] },
      { value: 'copy-id', label: 'Copy issue ID', icon: <Copy {...icon} />, keys: ['⌘', '.'] },
      { value: 'copy-link', label: 'Copy issue link', icon: <Link2 {...icon} /> },
    ],
  },
  {
    value: 'Navigation',
    items: [
      { value: 'inbox', label: 'Go to Inbox', icon: <Inbox {...icon} /> },
      { value: 'settings', label: 'Open settings', icon: <Settings {...icon} />, keys: ['⌘', ','] },
      { value: 'theme', label: 'Switch theme', icon: <Moon {...icon} /> },
    ],
  },
];

function ActionList({ onRun }: { onRun: (action: Action) => void }) {
  return (
    <Command.Root items={actions}>
      <Command.Input aria-label="Search commands" placeholder="Type a command or search…" />
      <Command.Empty>No results</Command.Empty>
      <Command.List>
        {(group: ActionGroup) => (
          <Command.Group key={group.value} items={group.items}>
            <Command.GroupLabel>{group.value}</Command.GroupLabel>
            <Command.Collection>
              {(action: Action) => (
                <Command.Item
                  key={action.value}
                  value={action}
                  icon={action.icon}
                  shortcut={action.keys && <Kbd.Group keys={action.keys} />}
                  onClick={() => onRun(action)}
                >
                  {action.label}
                </Command.Item>
              )}
            </Command.Collection>
          </Command.Group>
        )}
      </Command.List>
    </Command.Root>
  );
}

export function CommandDefault() {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div {...stylex.props(styles.panel)}>
      <ActionList onRun={(action) => setLast(action.label)} />
      <output aria-live="polite" hidden={last == null}>
        {last}
      </output>
    </div>
  );
}

export function CommandDialogDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<string | null>(null);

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

  return (
    <div {...stylex.props(styles.row)}>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open command menu <Kbd.Group keys={['⌘', 'J']} label="Command J" />
      </Button>
      {last && <span {...stylex.props(styles.note)}>Ran “{last}”</span>}
      <Command.Dialog open={open} onOpenChange={setOpen}>
        <ActionList
          onRun={(action) => {
            setLast(action.label);
            setOpen(false);
          }}
        />
      </Command.Dialog>
    </div>
  );
}

interface Status {
  value: string;
  label: string;
  icon: ReactNode;
}

const statuses: Status[] = [
  { value: 'backlog', label: 'Backlog', icon: <CircleDashed {...icon} /> },
  { value: 'todo', label: 'Todo', icon: <Circle {...icon} /> },
  { value: 'in-progress', label: 'In Progress', icon: <CircleDot {...icon} /> },
  { value: 'done', label: 'Done', icon: <CircleCheck {...icon} /> },
  { value: 'canceled', label: 'Canceled', icon: <CircleX {...icon} /> },
];

export function CommandPicker() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(statuses[2]);

  return (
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
                {(item: Status) => (
                  <Command.Item
                    key={item.value}
                    value={item}
                    icon={item.icon}
                    shortcut={
                      item.value === status.value ? (
                        <Check {...icon} aria-label="Current" />
                      ) : undefined
                    }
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
    </Popover.Root>
  );
}
