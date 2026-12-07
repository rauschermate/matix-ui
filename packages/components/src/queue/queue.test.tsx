import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen, within } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { Queue, type QueueItemStatus } from './queue';

const testSx = stylex.create({ custom: { color: 'red' } });

async function rules() {
  return stylexRules(require.resolve('./queue.styles.ts'));
}

function Todo(props: { status?: QueueItemStatus; onRemove?: () => void; onMove?: () => void }) {
  return (
    <Queue.Item status={props.status}>
      <Queue.ItemIndicator />
      <Queue.ItemContent>Write the release notes</Queue.ItemContent>
      <Queue.ItemDescription>Due Friday</Queue.ItemDescription>
      <Queue.ItemActions>
        <Queue.ItemAction aria-label="Move up" onClick={props.onMove}>
          ↑
        </Queue.ItemAction>
        <Queue.ItemAction aria-label="Remove" onClick={props.onRemove}>
          ×
        </Queue.ItemAction>
      </Queue.ItemActions>
    </Queue.Item>
  );
}

function Board() {
  return (
    <Queue.Root>
      <Queue.Section>
        <Queue.SectionTrigger count={2}>To do</Queue.SectionTrigger>
        <Queue.SectionContent>
          <Queue.List aria-label="To do">
            <Todo status="pending" />
            <Queue.Item>
              <Queue.ItemIndicator />
              <Queue.ItemContent>Update the changelog</Queue.ItemContent>
            </Queue.Item>
          </Queue.List>
        </Queue.SectionContent>
      </Queue.Section>
      <Queue.Section defaultOpen={false}>
        <Queue.SectionTrigger count={1}>Completed</Queue.SectionTrigger>
        <Queue.SectionContent>
          <Queue.List aria-label="Completed">
            <Todo status="completed" />
          </Queue.List>
        </Queue.SectionContent>
      </Queue.Section>
    </Queue.Root>
  );
}

describe('Queue', () => {
  it('renders each list as a real list of items', () => {
    render(<Board />);
    const list = screen.getByRole('list', { name: 'To do' });
    expect(list.tagName).toBe('UL');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0].tagName).toBe('LI');
  });

  it('maps each status to a Trace status and announces it before the text', () => {
    const cases = [
      ['pending', 'pending', 'Pending'],
      ['in-progress', 'running', 'In progress'],
      ['completed', 'done', 'Completed'],
    ] as const;
    for (const [status, trace, text] of cases) {
      const { unmount } = render(
        <ul>
          <Todo status={status} />
        </ul>,
      );
      const item = screen.getByRole('listitem');
      expect(item).toHaveAttribute('data-status', trace);
      expect(item).toHaveTextContent(new RegExp(`^${text},\\s?Write the release notes`));
      unmount();
    }
  });

  it('is pending without a status', () => {
    render(<Board />);
    const item = screen.getByText('Update the changelog').closest('li')!;
    expect(item).toHaveAttribute('data-status', 'pending');
  });

  it('translates the status text with `labels`', () => {
    render(
      <ul>
        <Queue.Item status="in-progress" labels={{ 'in-progress': 'In Arbeit' }}>
          <Queue.ItemContent>Tests schreiben</Queue.ItemContent>
        </Queue.Item>
      </ul>,
    );
    expect(screen.getByRole('listitem')).toHaveTextContent(/^In Arbeit,\s?Tests schreiben$/);
  });

  it('shows the status with a hidden icon', () => {
    render(
      <ul>
        <Todo status="completed" />
      </ul>,
    );
    const icon = screen.getByRole('listitem').querySelector('svg')!.parentElement!;
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Board />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Queue sections', () => {
  it('names the section trigger with the title and the count', () => {
    render(<Board />);
    expect(screen.getByRole('button', { name: /^To do,\s?2 items$/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByRole('button', { name: /^Completed,\s?1 item$/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('shows the count and hides it from assistive technology', () => {
    render(<Board />);
    const count = within(screen.getByRole('button', { name: /^To do/ })).getByText('2');
    expect(count).toHaveAttribute('aria-hidden', 'true');
  });

  it('translates the count text with `labels`', () => {
    render(
      <Queue.Section>
        <Queue.SectionTrigger count={3} labels={{ count: (n) => `${n} Aufgaben` }}>
          Offen
        </Queue.SectionTrigger>
      </Queue.Section>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName(/^Offen,\s?3 Aufgaben$/);
  });

  it('shows no count without `count`', () => {
    render(
      <Queue.Section>
        <Queue.SectionTrigger>Later</Queue.SectionTrigger>
      </Queue.Section>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName('Later');
  });

  it('opens and closes a section with the keyboard', async () => {
    const { user } = render(<Board />);
    const completed = screen.getByRole('button', { name: /^Completed/ });
    completed.focus();
    await user.keyboard('{Enter}');
    expect(completed).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('list', { name: 'Completed' })).toBeInTheDocument();
    await user.keyboard(' ');
    expect(completed).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports controlled `open` with `onOpenChange`', async () => {
    const onOpenChange = vi.fn();
    const { user } = render(
      <Queue.Section open={false} onOpenChange={onOpenChange}>
        <Queue.SectionTrigger count={1}>To do</Queue.SectionTrigger>
      </Queue.Section>,
    );
    await user.click(screen.getByRole('button'));
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Queue item actions', () => {
  it('renders each action as a named button', () => {
    render(
      <ul>
        <Todo />
      </ul>,
    );
    expect(screen.getByRole('button', { name: 'Move up' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove' })).toHaveAttribute('data-variant', 'ghost');
  });

  it('reaches and runs the actions with the keyboard', async () => {
    const onMove = vi.fn();
    const onRemove = vi.fn();
    const { user } = render(
      <ul>
        <Todo onMove={onMove} onRemove={onRemove} />
      </ul>,
    );
    await user.tab();
    expect(screen.getByRole('button', { name: 'Move up' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onMove).toHaveBeenCalledOnce();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Remove' })).toHaveFocus();
    await user.keyboard(' ');
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it('shows the actions on hover, on focus, and on a touch screen', async () => {
    const queue = await rules();
    render(
      <ul>
        <Todo />
      </ul>,
    );
    const actions = screen.getByRole('button', { name: 'Remove' }).parentElement!;
    const css = rulesFor(actions, queue);
    expect(css).toMatch(/^\.[a-z0-9]+\{opacity:0\}/m);
    expect(css).toMatch(/:hover \*\)\{opacity:1\}/);
    expect(css).toMatch(/:focus-within \*\)\{opacity:1\}/);
    expect(css).toMatch(/\(hover: none\)\{[^{]*\{opacity:1\}/);
  });

  it('strikes through the text of a completed item', async () => {
    const queue = await rules();
    render(
      <ul>
        <Todo status="completed" />
      </ul>,
    );
    expect(rulesFor(screen.getByText('Write the release notes'), queue)).toMatch(
      /\[data-status="done"\][^{]*\{text-decoration-line:line-through\}/,
    );
  });
});

describe('Queue list height', () => {
  it('caps the height with a default and takes `maxHeight`', async () => {
    const queue = await rules();
    const { rerender } = render(<Queue.List aria-label="List" />);
    const viewport = screen.getByRole('list').parentElement!;
    expect(rulesFor(viewport, queue)).toContain('max-height:var(--mtx-queue-max-height,320px)');
    rerender(<Queue.List aria-label="List" maxHeight={200} />);
    const root = viewport.parentElement!;
    expect(root.style.getPropertyValue('--mtx-queue-max-height')).toBe('200px');
    rerender(<Queue.List aria-label="List" maxHeight="50vh" />);
    expect(root.style.getPropertyValue('--mtx-queue-max-height')).toBe('50vh');
  });
});

describe('Queue style props', () => {
  it('applies sx to every part', () => {
    const { container } = render(
      <Queue.Root sx={testSx.custom} data-testid="root">
        <Queue.Section sx={testSx.custom} data-testid="section">
          <Queue.SectionTrigger sx={testSx.custom} count={1}>
            To do
          </Queue.SectionTrigger>
          <Queue.SectionContent sx={testSx.custom} data-testid="content">
            <Queue.List sx={testSx.custom}>
              <Queue.Item sx={testSx.custom}>
                <Queue.ItemIndicator sx={testSx.custom} data-testid="indicator" />
                <Queue.ItemContent sx={testSx.custom}>Text</Queue.ItemContent>
                <Queue.ItemDescription sx={testSx.custom}>Detail</Queue.ItemDescription>
                <Queue.ItemActions sx={testSx.custom} data-testid="actions">
                  <Queue.ItemAction sx={testSx.custom} aria-label="Remove" />
                </Queue.ItemActions>
              </Queue.Item>
            </Queue.List>
          </Queue.SectionContent>
        </Queue.Section>
      </Queue.Root>,
    );
    const custom = atomicClass(testSx.custom);
    for (const id of ['root', 'section', 'content', 'indicator', 'actions']) {
      expect(screen.getByTestId(id)).toHaveClass(custom);
    }
    expect(screen.getByRole('button', { name: /^To do/ })).toHaveClass(custom);
    expect(screen.getByRole('list')).toHaveClass(custom);
    expect(screen.getByRole('listitem')).toHaveClass(custom);
    expect(screen.getByText('Text')).toHaveClass(custom);
    expect(screen.getByText('Detail')).toHaveClass(custom);
    expect(screen.getByRole('button', { name: 'Remove' })).toHaveClass(custom);
    expect(container.querySelectorAll(`.${custom}`)).toHaveLength(11);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-item' } as unknown as Record<string, never>;
    render(
      <ul>
        <Queue.Item {...cast} />
      </ul>,
    );
    expect(screen.getByRole('listitem')).toHaveClass('my-item');
    expect(screen.getByRole('listitem').className).toContain('queue__styles.item');
  });
});
