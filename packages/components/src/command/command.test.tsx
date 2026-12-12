import { describe, it, expect, vi } from 'vitest';
import { useState } from 'react';
import { render, screen, waitFor, runAxe } from '../test-utils';
import { Command } from './command';

interface Action {
  value: string;
  label: string;
  shortcut?: string;
  disabled?: boolean;
}

interface ActionGroup {
  value: string;
  items: Action[];
}

const groups: ActionGroup[] = [
  {
    value: 'Issue',
    items: [
      { value: 'status', label: 'Change status', shortcut: 'S' },
      { value: 'assign', label: 'Assign to', shortcut: 'A' },
    ],
  },
  {
    value: 'Navigation',
    items: [
      { value: 'inbox', label: 'Go to Inbox' },
      { value: 'archive', label: 'Go to Archive', disabled: true },
    ],
  },
];

function Palette({ onRun = () => {} }: { onRun?: (value: string) => void }) {
  return (
    <Command.Root items={groups}>
      <Command.Input aria-label="Search commands" placeholder="Type a command" />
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
                  disabled={action.disabled}
                  icon={<svg data-testid={`icon-${action.value}`} />}
                  shortcut={action.shortcut ? <kbd>{action.shortcut}</kbd> : undefined}
                  onClick={() => onRun(action.value)}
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

function highlighted() {
  return screen.getAllByRole('option').find((o) => o.hasAttribute('data-highlighted'));
}

describe('Command', () => {
  it('renders the input and every item without a trigger', () => {
    render(<Palette />);
    expect(screen.getByRole('combobox', { name: 'Search commands' })).toBeDefined();
    expect(screen.getByRole('listbox')).toBeDefined();
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByText('Issue')).toBeDefined();
    expect(screen.getByText('Navigation')).toBeDefined();
  });

  it('renders the icon and the shortcut in the row', () => {
    render(<Palette />);
    const option = screen.getByRole('option', { name: /Change status/ });
    expect(option.querySelector('[data-testid="icon-status"]')).not.toBeNull();
    expect(option.querySelector('kbd')?.textContent).toBe('S');
  });

  it('hides the icon from assistive technology', () => {
    render(<Palette />);
    const icon = screen.getByTestId('icon-status');
    expect(icon.parentElement?.getAttribute('aria-hidden')).toBe('true');
  });

  it('highlights the first item at once', async () => {
    render(<Palette />);
    await waitFor(() => expect(highlighted()?.textContent).toContain('Change status'));
  });

  it('moves the highlight with the arrow keys', async () => {
    const { user } = render(<Palette />);
    await user.click(screen.getByRole('combobox'));
    await waitFor(() => expect(highlighted()?.textContent).toContain('Change status'));
    await user.keyboard('{ArrowDown}');
    expect(highlighted()?.textContent).toContain('Assign to');
    await user.keyboard('{ArrowDown}');
    expect(highlighted()?.textContent).toContain('Go to Inbox');
  });

  it('runs the highlighted item on Enter', async () => {
    const onRun = vi.fn();
    const { user } = render(<Palette onRun={onRun} />);
    await user.click(screen.getByRole('combobox'));
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onRun).toHaveBeenCalledWith('assign');
  });

  it('runs an item on click', async () => {
    const onRun = vi.fn();
    const { user } = render(<Palette onRun={onRun} />);
    await user.click(screen.getByRole('option', { name: /Go to Inbox/ }));
    expect(onRun).toHaveBeenCalledWith('inbox');
  });

  it('filters the items as the user types', async () => {
    const { user } = render(<Palette />);
    await user.type(screen.getByRole('combobox'), 'assign');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByRole('option', { name: /Assign to/ })).toBeDefined();
  });

  it('hides a group when none of its items match', async () => {
    const { user } = render(<Palette />);
    await user.type(screen.getByRole('combobox'), 'inbox');
    expect(screen.queryByText('Issue')).toBeNull();
    expect(screen.getByText('Navigation')).toBeDefined();
  });

  it('highlights the first match after a filter', async () => {
    const onRun = vi.fn();
    const { user } = render(<Palette onRun={onRun} />);
    await user.type(screen.getByRole('combobox'), 'inbox');
    await user.keyboard('{Enter}');
    expect(onRun).toHaveBeenCalledWith('inbox');
  });

  it('shows the empty state when nothing matches', async () => {
    const { user } = render(<Palette />);
    expect(screen.queryByText('No results')).toBeNull();
    await user.type(screen.getByRole('combobox'), 'zzz');
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByText('No results')).toBeDefined();
  });

  it('marks a disabled item and does not run it', async () => {
    const onRun = vi.fn();
    const { user } = render(<Palette onRun={onRun} />);
    const option = screen.getByRole('option', { name: /Go to Archive/ });
    expect(option.getAttribute('aria-disabled')).toBe('true');
    await user.click(option);
    expect(onRun).not.toHaveBeenCalled();
  });

  it('keeps a controlled query', async () => {
    function Controlled() {
      const [query, setQuery] = useState('status');
      return (
        <>
          <output data-testid="query">{query}</output>
          <Command.Root items={groups} value={query} onValueChange={setQuery}>
            <Command.Input aria-label="Search commands" />
            <Command.List>
              {(group: ActionGroup) => (
                <Command.Group key={group.value} items={group.items}>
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
          </Command.Root>
        </>
      );
    }
    const { user } = render(<Controlled />);
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await user.clear(screen.getByRole('combobox'));
    expect(screen.getByTestId('query').textContent).toBe('');
    expect(screen.getAllByRole('option')).toHaveLength(4);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Palette />);
    expect(await runAxe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations in the empty state', async () => {
    const { container, user } = render(<Palette />);
    await user.type(screen.getByRole('combobox'), 'zzz');
    expect(await runAxe(container)).toHaveNoViolations();
  });
});

describe('Command.Dialog', () => {
  function DialogPalette({ onRun = () => {} }: { onRun?: (value: string) => void }) {
    const [open, setOpen] = useState(true);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Open
        </button>
        <Command.Dialog open={open} onOpenChange={setOpen}>
          <Palette
            onRun={(value) => {
              onRun(value);
              setOpen(false);
            }}
          />
        </Command.Dialog>
      </>
    );
  }

  it('opens as a labelled modal dialog', async () => {
    render(<DialogPalette />);
    const dialog = await screen.findByRole('dialog', { name: 'Command menu' });
    expect(dialog).toBeDefined();
  });

  it('takes a translated label', async () => {
    render(
      <Command.Dialog open label="Befehle">
        <Palette />
      </Command.Dialog>,
    );
    expect(await screen.findByRole('dialog', { name: 'Befehle' })).toBeDefined();
  });

  it('focuses the input when it opens', async () => {
    render(<DialogPalette />);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('combobox')));
  });

  it('closes on Escape', async () => {
    const { user } = render(<DialogPalette />);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('combobox')));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('closes on Escape after a search', async () => {
    const { user } = render(<DialogPalette />);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('combobox')));
    await user.type(screen.getByRole('combobox'), 'inbox');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('runs an item with Enter and closes', async () => {
    const onRun = vi.fn();
    const { user } = render(<DialogPalette onRun={onRun} />);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('combobox')));
    await user.keyboard('{Enter}');
    expect(onRun).toHaveBeenCalledWith('status');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('has no accessibility violations when open', async () => {
    const { baseElement } = render(<DialogPalette />);
    await screen.findByRole('dialog');
    expect(await runAxe(baseElement)).toHaveNoViolations();
  });
});
