import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen, within } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { Task, type TaskStatus } from './task';

const testSx = stylex.create({ custom: { color: 'red' } });

function Search(props: { status?: TaskStatus; defaultOpen?: boolean; open?: boolean }) {
  return (
    <Task.Root status={props.status} defaultOpen={props.defaultOpen} open={props.open}>
      <Task.Trigger title="Find the chat hook" />
      <Task.Content>
        <Task.Item status="done">
          Read <Task.ItemFile>package.json</Task.ItemFile>
        </Task.Item>
        <Task.Item status="running">Searched for “useChat”</Task.Item>
        <Task.Item status="pending">Update the imports</Task.Item>
      </Task.Content>
    </Task.Root>
  );
}

describe('Task', () => {
  it('renders the trigger as a button with the status before the title', () => {
    render(<Search status="done" />);
    const trigger = screen.getByRole('button', { name: /^Done,\s?Find the chat hook$/ });
    expect(trigger).toHaveAttribute('data-status', 'done');
  });

  it('passes each status to Trace without a change', () => {
    for (const status of ['pending', 'running', 'done', 'error'] as const) {
      const { unmount } = render(<Search status={status} />);
      expect(screen.getByRole('button')).toHaveAttribute('data-status', status);
      unmount();
    }
  });

  it('has no status text without a status', () => {
    render(<Search />);
    expect(screen.getByRole('button')).toHaveAccessibleName('Find the chat hook');
    expect(screen.getByRole('button')).not.toHaveAttribute('data-status');
  });

  it('announces the status of each item before its text', () => {
    render(<Search defaultOpen />);
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items.map((item) => item.dataset.status)).toEqual(['done', 'running', 'pending']);
    expect(items[0]).toHaveTextContent(/^Done,\s?Read package\.json$/);
    expect(items[1]).toHaveTextContent(/^Running,\s?Searched for “useChat”$/);
    expect(items[2]).toHaveTextContent(/^Pending,\s?Update the imports$/);
  });

  it('translates the status text with `labels`', () => {
    render(
      <Task.Root status="running" defaultOpen>
        <Task.Trigger title="Suche" labels={{ running: 'Läuft' }} />
        <Task.Content>
          <Task.Item status="error" labels={{ error: 'Fehler' }}>
            Datei lesen
          </Task.Item>
        </Task.Content>
      </Task.Root>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName(/^Läuft,\s?Suche$/);
    expect(screen.getByRole('listitem')).toHaveTextContent(/^Fehler,\s?Datei lesen$/);
  });

  it('accepts the title as children', () => {
    render(
      <Task.Root>
        <Task.Trigger>Read the docs</Task.Trigger>
      </Task.Root>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName('Read the docs');
  });

  it('is not a list item when it stands alone', () => {
    render(<Search />);
    expect(screen.queryByRole('listitem')).toBeNull();
  });

  it('renders a custom icon for the trigger and an item', () => {
    render(
      <Task.Root defaultOpen>
        <Task.Trigger title="Search" icon={<svg data-testid="trigger-icon" />} />
        <Task.Content>
          <Task.Item icon={<svg data-testid="item-icon" />}>Read</Task.Item>
        </Task.Content>
      </Task.Root>,
    );
    for (const id of ['trigger-icon', 'item-icon']) {
      const icon = screen.getByTestId(id);
      expect(icon.parentElement).toHaveAttribute('aria-hidden', 'true');
      expect(icon.parentElement?.querySelectorAll('path')).toHaveLength(0);
    }
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Search status="running" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Task open state', () => {
  it('is closed by default when it does not run', () => {
    render(<Search status="done" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('opens while it runs', () => {
    render(<Search status="running" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });

  it('opens when the status changes to running, and stays open after', () => {
    const { rerender } = render(<Search status="pending" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    rerender(<Search status="running" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    rerender(<Search status="done" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });

  it('keeps `defaultOpen={false}` while it runs at mount', () => {
    render(<Search status="running" defaultOpen={false} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens with `defaultOpen`', () => {
    render(<Search status="done" defaultOpen />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });

  it('stays closed after the reader closes it while it runs', async () => {
    const { user, rerender } = render(<Search status="running" />);
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    rerender(<Search status="running" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports controlled `open` with `onOpenChange`', async () => {
    const onOpenChange = vi.fn();
    const { user } = render(
      <Task.Root status="running" open={false} onOpenChange={onOpenChange}>
        <Task.Trigger title="Search" />
        <Task.Content>
          <Task.Item>Read</Task.Item>
        </Task.Content>
      </Task.Root>,
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    await user.click(screen.getByRole('button'));
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens and closes with Enter and Space', async () => {
    const { user } = render(<Search status="done" />);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(' ');
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Task.ItemFile', () => {
  it('shows the name in a code element after a hidden icon', () => {
    render(<Task.ItemFile>src/app.tsx</Task.ItemFile>);
    const name = screen.getByText('src/app.tsx');
    expect(name.tagName).toBe('CODE');
    const icon = name.previousElementSibling!;
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon.querySelector('svg')).not.toBeNull();
  });

  it('keeps the name visible on a running line, where the title shimmers', async () => {
    const task = await stylexRules(require.resolve('./task.styles.ts'));
    render(<Task.ItemFile>a.ts</Task.ItemFile>);
    expect(rulesFor(screen.getByText('a.ts'), task)).toContain(
      '-webkit-text-fill-color:currentColor',
    );
  });

  it('takes a custom icon', () => {
    render(<Task.ItemFile icon={<svg data-testid="ts" />}>app.ts</Task.ItemFile>);
    expect(screen.getByTestId('ts').parentElement).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Task style props', () => {
  it('applies sx to every part', () => {
    const { container } = render(
      <Task.Root sx={testSx.custom} defaultOpen data-testid="root">
        <Task.Trigger sx={testSx.custom} title="Search" />
        <Task.Content sx={testSx.custom} data-testid="content">
          <Task.Item sx={testSx.custom} data-testid="item">
            Read <Task.ItemFile sx={testSx.custom} data-testid="file" />
          </Task.Item>
        </Task.Content>
      </Task.Root>,
    );
    const custom = atomicClass(testSx.custom);
    for (const id of ['root', 'content', 'item', 'file']) {
      expect(screen.getByTestId(id)).toHaveClass(custom);
    }
    expect(screen.getByRole('button')).toHaveClass(custom);
    expect(container.querySelectorAll(`.${custom}`)).toHaveLength(5);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-file' } as unknown as Record<string, never>;
    render(<Task.ItemFile {...cast}>a.ts</Task.ItemFile>);
    const file = screen.getByText('a.ts').parentElement!;
    expect(file).toHaveClass('my-file');
    expect(file.className).toContain('task__styles.file');
  });
});
