import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen, waitFor, within } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { Tool } from '../tool/tool';
import { Subagent, type SubagentStatus } from './subagent';

const testSx = stylex.create({ custom: { color: 'red' } });

function Run({
  status,
  defaultOpen,
  model = 'small-model',
}: {
  status: SubagentStatus;
  defaultOpen?: boolean;
  model?: string;
}) {
  return (
    <Subagent.Root status={status} defaultOpen={defaultOpen}>
      <Subagent.Trigger name="researcher" model={model} duration={12000} />
      <Subagent.Content>
        <Subagent.Instructions>Find three sources on tide tables.</Subagent.Instructions>
        <Subagent.Tools>
          <Subagent.Tool name="web_search" status="done">
            tide tables Lisbon
          </Subagent.Tool>
          <Subagent.Tool name="read_page" status="running" />
        </Subagent.Tools>
        <Subagent.Output output="Found 3 sources." errorText="The search service did not answer." />
      </Subagent.Content>
    </Subagent.Root>
  );
}

describe('Subagent trigger', () => {
  const cases: [SubagentStatus, string][] = [
    ['pending', 'Pending'],
    ['running', 'Running'],
    ['done', 'Done'],
    ['error', 'Error'],
  ];

  it.each(cases)('maps the %s status to the Trace status and its text', (status, text) => {
    render(<Run status={status} />);
    const trigger = screen.getByRole('button', { name: new RegExp(`^${text},\\s?researcher`) });
    expect(trigger).toHaveAttribute('data-status', status);
  });

  it('marks the root with the status', () => {
    const { container } = render(<Run status="error" />);
    expect(container.firstElementChild).toHaveAttribute('data-subagent-status', 'error');
  });

  it('names the button with the status, the name, the model, and the duration', () => {
    render(<Run status="done" />);
    expect(screen.getByRole('button')).toHaveAccessibleName(
      /^Done,\s?researcher\s?small-model\s?12s$/,
    );
  });

  it('shows the model in a badge and leaves it out when absent', () => {
    const { unmount } = render(<Run status="done" />);
    expect(screen.getByText('small-model').className).toContain('badge__styles');
    unmount();
    render(
      <Subagent.Root status="done">
        <Subagent.Trigger name="researcher" />
      </Subagent.Root>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName(/^Done,\s?researcher$/);
  });

  it('translates the status text with `labels`', () => {
    render(
      <Subagent.Root status="running">
        <Subagent.Trigger name="researcher" labels={{ running: 'Läuft' }} />
      </Subagent.Root>,
    );
    expect(screen.getByRole('button', { name: /^Läuft,\s?researcher$/ })).toBeInTheDocument();
  });

  it('shimmers the name, not the badge, while running', async () => {
    const shimmer = await stylexRules(require.resolve('../shimmer/shimmer.styles.ts'));
    render(<Run status="running" />);
    expect(rulesFor(screen.getByText('researcher'), shimmer)).toMatch(/background-clip:text/);
    expect(rulesFor(screen.getByText('small-model'), shimmer)).toBe('');
  });

  it('renders a custom icon', () => {
    render(
      <Subagent.Root status="done">
        <Subagent.Trigger name="researcher" icon={<svg data-testid="icon" />} />
      </Subagent.Root>,
    );
    expect(screen.getByTestId('icon').closest('[aria-hidden]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });
});

describe('Subagent open state', () => {
  it('is closed by default and opens on click', async () => {
    const { user } = render(<Run status="done" />);
    const trigger = screen.getByRole('button');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Instructions')).toBeNull();
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(screen.getByText('Instructions')).toBeVisible());
  });

  it('supports controlled `open` with `onOpenChange`', async () => {
    const onOpenChange = vi.fn();
    const { user } = render(
      <Subagent.Root status="running" open={false} onOpenChange={onOpenChange}>
        <Subagent.Trigger name="researcher" />
        <Subagent.Content>Body</Subagent.Content>
      </Subagent.Root>,
    );
    await user.click(screen.getByRole('button'));
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps the content in the DOM with `keepMounted`', () => {
    render(
      <Subagent.Root status="done">
        <Subagent.Trigger name="researcher" />
        <Subagent.Content keepMounted>
          <Subagent.Instructions>Hidden task</Subagent.Instructions>
        </Subagent.Content>
      </Subagent.Root>,
    );
    expect(screen.getByText('Hidden task')).not.toBeVisible();
  });
});

describe('Subagent content', () => {
  it('shows the instructions under a label', () => {
    render(<Run status="done" defaultOpen />);
    expect(screen.getByText('Instructions')).toBeVisible();
    expect(screen.getByText('Find three sources on tide tables.')).toBeVisible();
  });

  it('lists the tool calls with their own status', () => {
    render(<Run status="running" defaultOpen />);
    const list = screen.getByRole('list', { name: 'Tools' });
    const lines = within(list).getAllByRole('listitem');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toHaveAttribute('data-status', 'done');
    expect(lines[0]).toHaveTextContent(/^Done,\s?web_searchtide tables Lisbon$/);
    expect(lines[1]).toHaveAttribute('data-status', 'running');
    expect(screen.getByText('web_search').tagName).toBe('CODE');
  });

  it('holds full Tool components as list items', async () => {
    const { container } = render(
      <Subagent.Root status="running" defaultOpen>
        <Subagent.Trigger name="researcher" />
        <Subagent.Content>
          <Subagent.Tools>
            <Subagent.Tool name="web_search" status="done" />
            <Tool.Root state="output-available" role="listitem">
              <Tool.Trigger name="read_page" />
            </Tool.Root>
          </Subagent.Tools>
        </Subagent.Content>
      </Subagent.Root>,
    );
    const list = screen.getByRole('list', { name: 'Tools' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /^Completed,\s?read_page$/ })).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows a string result in a code view under "Result"', () => {
    render(<Run status="done" defaultOpen />);
    expect(screen.getByRole('region', { name: 'Result' })).toHaveTextContent(/^Found 3 sources\.$/);
    expect(screen.queryByText('The search service did not answer.')).toBeNull();
  });

  it('shows rich children as the result', () => {
    render(
      <Subagent.Root status="done" defaultOpen>
        <Subagent.Content>
          <Subagent.Output output="ignored">
            <p>Three sources</p>
          </Subagent.Output>
        </Subagent.Content>
      </Subagent.Root>,
    );
    expect(screen.getByText('Result')).toBeVisible();
    expect(screen.getByText('Three sources')).toBeVisible();
    expect(screen.queryByText('ignored')).toBeNull();
  });

  it('shows the error text in place of the result on an error', () => {
    render(<Run status="error" defaultOpen />);
    expect(screen.getByText('Error')).toBeVisible();
    expect(screen.getByText('The search service did not answer.')).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Result' })).toBeNull();
  });

  it('renders no output before there is a result', () => {
    render(
      <Subagent.Root status="running" defaultOpen>
        <Subagent.Content>
          <Subagent.Output data-testid="output" errorText="Unused" />
        </Subagent.Content>
      </Subagent.Root>,
    );
    expect(screen.queryByTestId('output')).toBeNull();
  });

  it('translates the labels', () => {
    render(
      <Subagent.Root status="done" defaultOpen>
        <Subagent.Content>
          <Subagent.Instructions label="Auftrag">Text</Subagent.Instructions>
          <Subagent.Tools label="Werkzeuge" />
          <Subagent.Output label="Ergebnis" output="ok" />
        </Subagent.Content>
      </Subagent.Root>,
    );
    expect(screen.getByText('Auftrag')).toBeVisible();
    expect(screen.getByRole('list', { name: 'Werkzeuge' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Ergebnis' })).toBeInTheDocument();
  });
});

describe('Subagent accessibility', () => {
  it.each<SubagentStatus>(['pending', 'running', 'done', 'error'])(
    'has no accessibility violations in the %s status',
    async (status) => {
      const { container } = render(<Run status={status} defaultOpen />);
      expect(await axe(container)).toHaveNoViolations();
    },
  );
});

describe('Subagent styles', () => {
  it('applies sx to every part', () => {
    render(
      <Subagent.Root status="error" defaultOpen sx={testSx.custom} data-testid="root">
        <Subagent.Trigger name="researcher" sx={testSx.custom} />
        <Subagent.Content sx={testSx.custom} data-testid="content">
          <Subagent.Instructions sx={testSx.custom} data-testid="instructions">
            Task
          </Subagent.Instructions>
          <Subagent.Tools sx={testSx.custom} data-testid="tools">
            <Subagent.Tool name="a" sx={testSx.custom} data-testid="tool" />
          </Subagent.Tools>
          <Subagent.Output errorText="Failed" sx={testSx.custom} data-testid="output" />
        </Subagent.Content>
      </Subagent.Root>,
    );
    const custom = atomicClass(testSx.custom);
    for (const id of ['root', 'content', 'instructions', 'tools', 'tool', 'output']) {
      expect(screen.getByTestId(id)).toHaveClass(custom);
    }
    expect(screen.getByRole('button')).toHaveClass(custom);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-section' } as unknown as Record<string, never>;
    render(
      <Subagent.Root status="done" defaultOpen>
        <Subagent.Content>
          <Subagent.Instructions data-testid="instructions" {...cast}>
            Task
          </Subagent.Instructions>
        </Subagent.Content>
      </Subagent.Root>,
    );
    const section = screen.getByTestId('instructions');
    expect(section).toHaveClass('my-section');
    expect(section.className).toContain('tool__styles.section');
  });
});
