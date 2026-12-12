import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Command } from './command';

interface Action {
  value: string;
  label: string;
}

const groups = [
  {
    value: 'Issue',
    items: [
      { value: 'status', label: 'Change status' },
      { value: 'assign', label: 'Assign to' },
    ],
  },
  {
    value: 'Navigation',
    items: [
      { value: 'inbox', label: 'Go to Inbox' },
      { value: 'archive', label: 'Go to Archive' },
    ],
  },
];

describe('Command SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render grouped command list to HTML', () => {
      renderToStaticMarkup(
        <Command.Root items={groups}>
          <Command.Input aria-label="Search commands" />
          <Command.Empty>No results</Command.Empty>
          <Command.List>
            {(group: (typeof groups)[number]) => (
              <Command.Group key={group.value} items={group.items}>
                <Command.GroupLabel>{group.value}</Command.GroupLabel>
                <Command.Collection>
                  {(action: Action) => (
                    <Command.Item key={action.value} value={action}>
                      {action.label}
                    </Command.Item>
                  )}
                </Command.Collection>
              </Command.Group>
            )}
          </Command.List>
        </Command.Root>,
      );
    }).run();
  });
});
