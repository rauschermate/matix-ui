import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen, waitFor, within } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { Trace } from '../trace/trace';
import { Tool, type ToolState } from './tool';
import { formatValue } from './format-value';

const testSx = stylex.create({ custom: { color: 'red' } });

const INPUT = { city: 'Lisbon', days: 3 };

function WeatherTool({
  state,
  defaultOpen,
  output = { temperature: 21 },
}: {
  state: ToolState;
  defaultOpen?: boolean;
  output?: unknown;
}) {
  return (
    <Tool.Root state={state} defaultOpen={defaultOpen}>
      <Tool.Trigger name="get_weather" />
      <Tool.Content>
        <Tool.Input input={INPUT} />
        <Tool.Output output={output} errorText="The weather service did not answer." />
      </Tool.Content>
    </Tool.Root>
  );
}

describe('Tool trigger', () => {
  const cases: [ToolState, string, string][] = [
    ['input-streaming', 'Preparing', 'running'],
    ['input-available', 'Running', 'running'],
    ['approval-requested', 'Needs approval', 'pending'],
    ['output-available', 'Completed', 'done'],
    ['output-error', 'Failed', 'error'],
    ['output-denied', 'Denied', 'skipped'],
  ];

  it.each(cases)('shows the %s state as text and as a Trace status', (state, text, status) => {
    render(<WeatherTool state={state} />);
    const trigger = screen.getByRole('button', { name: new RegExp(`^${text},\\s?get_weather$`) });
    expect(trigger).toHaveAttribute('data-status', status);
    expect(trigger).toHaveAttribute('data-state', state);
    expect(trigger).toHaveTextContent(text);
  });

  it('marks the root with the state', () => {
    const { container } = render(<WeatherTool state="output-error" />);
    expect(container.firstElementChild).toHaveAttribute('data-state', 'output-error');
  });

  it('replaces the state text with `labels`', () => {
    render(
      <Tool.Root state="output-available">
        <Tool.Trigger name="get_weather" labels={{ 'output-available': 'Fertig' }} />
      </Tool.Root>,
    );
    expect(screen.getByRole('button', { name: /^Fertig,\s?get_weather$/ })).toBeInTheDocument();
  });

  it('shows a human title in place of the name', () => {
    render(
      <Tool.Root state="input-available">
        <Tool.Trigger name="web_search" title="Search the web" />
      </Tool.Root>,
    );
    expect(screen.getByRole('button', { name: /^Running,\s?Search the web$/ })).toBeVisible();
    expect(screen.queryByText('web_search')).toBeNull();
  });

  it('shows the name in a code element', () => {
    render(<WeatherTool state="output-available" />);
    expect(screen.getByText('get_weather').tagName).toBe('CODE');
  });

  it('hides the visible state text from assistive technology', () => {
    render(<WeatherTool state="output-available" />);
    const visible = screen.getAllByText('Completed', { exact: false });
    expect(visible.some((node) => node.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('renders a custom icon', () => {
    render(
      <Tool.Root state="output-available">
        <Tool.Trigger name="get_weather" icon={<svg data-testid="icon" />} />
      </Tool.Root>,
    );
    expect(screen.getByTestId('icon').closest('[aria-hidden]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });
});

describe('Tool open state', () => {
  it('is closed by default', () => {
    render(<WeatherTool state="output-available" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Parameters')).toBeNull();
  });

  it('stays closed on an error', () => {
    render(<WeatherTool state="output-error" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens with `defaultOpen`', () => {
    render(<WeatherTool state="output-available" defaultOpen />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });

  it('opens on an approval request at mount', () => {
    render(<WeatherTool state="approval-requested" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });

  it('opens when the state changes to an approval request', () => {
    const { rerender } = render(<WeatherTool state="input-streaming" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    rerender(<WeatherTool state="approval-requested" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    rerender(<WeatherTool state="output-available" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });

  it('keeps `defaultOpen={false}` on an approval request at mount', () => {
    render(<WeatherTool state="approval-requested" defaultOpen={false} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens and closes on click and with the keyboard', async () => {
    const user = userEvent.setup();
    render(<WeatherTool state="output-available" />);
    const trigger = screen.getByRole('button');
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(screen.getByText('Parameters')).toBeVisible());
    await user.keyboard('{Enter}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports controlled `open` with `onOpenChange`', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Tool.Root state="approval-requested" open={false} onOpenChange={onOpenChange}>
        <Tool.Trigger name="get_weather" />
        <Tool.Content>Body</Tool.Content>
      </Tool.Root>,
    );
    const trigger = screen.getByRole('button');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await user.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Tool input and output', () => {
  it('shows the input as formatted JSON under "Parameters"', () => {
    render(<WeatherTool state="output-available" defaultOpen />);
    const region = screen.getByRole('region', { name: 'Parameters' });
    expect(region.textContent).toBe('{\n  "city": "Lisbon",\n  "days": 3\n}\n');
  });

  it('shows a string input as it is', () => {
    render(
      <Tool.Root state="input-available" defaultOpen>
        <Tool.Content>
          <Tool.Input input="ls -la" />
        </Tool.Content>
      </Tool.Root>,
    );
    expect(screen.getByRole('region', { name: 'Parameters' })).toHaveTextContent(/^ls -la$/);
  });

  it('shows the output under "Result"', () => {
    render(<WeatherTool state="output-available" defaultOpen />);
    const region = screen.getByRole('region', { name: 'Result' });
    expect(region).toHaveTextContent('"temperature": 21');
    expect(screen.queryByText('The weather service did not answer.')).toBeNull();
  });

  it('shows the error text in place of the output on an error', () => {
    render(<WeatherTool state="output-error" defaultOpen />);
    expect(screen.getByText('Error')).toBeVisible();
    expect(screen.getByText('The weather service did not answer.')).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Result' })).toBeNull();
  });

  it('renders children as a custom output view', () => {
    render(
      <Tool.Root state="output-available" defaultOpen>
        <Tool.Content>
          <Tool.Output output={{ ignored: true }}>
            <p>21 degrees and sunny</p>
          </Tool.Output>
        </Tool.Content>
      </Tool.Root>,
    );
    expect(screen.getByText('Result')).toBeVisible();
    expect(screen.getByText('21 degrees and sunny')).toBeVisible();
    expect(screen.queryByText(/ignored/)).toBeNull();
  });

  it('renders nothing before there is a value', () => {
    render(
      <Tool.Root state="input-streaming" defaultOpen>
        <Tool.Content>
          <Tool.Input data-testid="input" />
          <Tool.Output data-testid="output" errorText="Unused" />
        </Tool.Content>
      </Tool.Root>,
    );
    expect(screen.queryByTestId('input')).toBeNull();
    expect(screen.queryByTestId('output')).toBeNull();
  });

  it('shows a null result', () => {
    render(<WeatherTool state="output-available" defaultOpen output={null} />);
    expect(screen.getByRole('region', { name: 'Result' })).toHaveTextContent(/^null$/);
  });

  it('translates the labels', () => {
    render(
      <Tool.Root state="output-error" defaultOpen>
        <Tool.Content>
          <Tool.Input input={INPUT} label="Parameter" />
          <Tool.Output errorText="Kaputt" errorLabel="Fehler" />
        </Tool.Content>
      </Tool.Root>,
    );
    expect(screen.getByRole('region', { name: 'Parameter' })).toBeInTheDocument();
    expect(screen.getByText('Fehler')).toBeVisible();
  });

  it('caps the height of a big value', () => {
    render(<WeatherTool state="output-available" defaultOpen />);
    const region = screen.getByRole('region', { name: 'Result' });
    expect(region.style.getPropertyValue('--mtx-code-max-height')).toBe('320px');
  });

  it('reads the state of its own root when a tool is nested in the output', () => {
    render(
      <Tool.Root state="output-error" defaultOpen>
        <Tool.Trigger name="run_agent" />
        <Tool.Content>
          <Tool.Output errorText="The agent stopped.">
            <span>unused</span>
          </Tool.Output>
          <Tool.Root state="output-available" defaultOpen>
            <Tool.Trigger name="read_file" />
            <Tool.Content>
              <Tool.Output output="file text" errorText="Not this one" />
            </Tool.Content>
          </Tool.Root>
        </Tool.Content>
      </Tool.Root>,
    );
    expect(screen.getByRole('button', { name: /^Failed,\s?run_agent$/ })).toBeVisible();
    expect(screen.getByRole('button', { name: /^Completed,\s?read_file$/ })).toBeVisible();
    expect(screen.getByRole('region', { name: 'Result' })).toHaveTextContent('file text');
    expect(screen.queryByText('Not this one')).toBeNull();
  });
});

describe('formatValue', () => {
  it('formats an object as indented JSON', () => {
    expect(formatValue({ a: [1, 'b'] })).toBe('{\n  "a": [\n    1,\n    "b"\n  ]\n}');
  });

  it('keeps a string as it is', () => {
    expect(formatValue('{"raw": true}')).toBe('{"raw": true}');
  });

  it('formats numbers, booleans, and null', () => {
    expect(formatValue(42)).toBe('42');
    expect(formatValue(false)).toBe('false');
    expect(formatValue(null)).toBe('null');
  });

  it('marks a circular reference and does not throw', () => {
    const node: Record<string, unknown> = { name: 'root' };
    node.self = node;
    node.list = [node];
    expect(formatValue(node)).toBe(
      '{\n  "name": "root",\n  "self": "[Circular]",\n  "list": [\n    "[Circular]"\n  ]\n}',
    );
  });

  it('does not mark a shared value that is not a cycle', () => {
    const shared = { id: 1 };
    expect(JSON.parse(formatValue({ a: shared, b: shared }))).toEqual({ a: shared, b: shared });
  });

  it('formats a BigInt, a Map, a Set, a Date, and an Error', () => {
    const value = {
      big: 10n,
      map: new Map([['k', 1]]),
      set: new Set([1, 2]),
      date: new Date('2026-01-02T03:04:05.000Z'),
      error: new TypeError('bad input'),
    };
    expect(JSON.parse(formatValue(value))).toEqual({
      big: '10n',
      map: { k: 1 },
      set: [1, 2],
      date: '2026-01-02T03:04:05.000Z',
      error: { name: 'TypeError', message: 'bad input' },
    });
  });

  it('marks a cycle through a Map', () => {
    const map = new Map<string, unknown>();
    map.set('self', map);
    expect(JSON.parse(formatValue(map))).toEqual({ self: '[Circular]' });
  });

  it('falls back to text when a getter throws', () => {
    const value = {
      get broken() {
        throw new Error('no');
      },
    };
    expect(formatValue(value)).toBe('[object Object]');
  });

  it('falls back to text for an object without a prototype that cannot be read', () => {
    const value = Object.create(null) as Record<string, unknown>;
    Object.defineProperty(value, 'x', {
      enumerable: true,
      get() {
        throw new Error('no');
      },
    });
    expect(formatValue(value)).toBe('[object Object]');
  });

  it('shows a function and a symbol as text', () => {
    expect(formatValue(Symbol('id'))).toBe('Symbol(id)');
    expect(formatValue({ run: () => 1 })).toBe('{}');
  });
});

describe('Tool accessibility', () => {
  it.each<ToolState>([
    'input-streaming',
    'approval-requested',
    'output-available',
    'output-error',
    'output-denied',
  ])('has no accessibility violations in the %s state', async (state) => {
    const { container } = render(<WeatherTool state={state} defaultOpen />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('fits in a Trace list as an item', async () => {
    const { container } = render(
      <Trace.Root aria-label="Steps">
        <Trace.Line status="done">
          <Trace.Title>Planned the trip</Trace.Title>
        </Trace.Line>
        <Tool.Root state="output-available" role="listitem">
          <Tool.Trigger name="get_weather" />
        </Tool.Root>
      </Trace.Root>,
    );
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(2);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Tool styles', () => {
  it('applies sx to every part', () => {
    render(
      <Tool.Root state="output-error" defaultOpen sx={testSx.custom} data-testid="root">
        <Tool.Trigger name="get_weather" sx={testSx.custom} />
        <Tool.Content sx={testSx.custom} data-testid="content">
          <Tool.Input input={INPUT} sx={testSx.custom} data-testid="input" />
          <Tool.Output errorText="Failed" sx={testSx.custom} data-testid="output" />
        </Tool.Content>
      </Tool.Root>,
    );
    const custom = atomicClass(testSx.custom);
    for (const id of ['root', 'content', 'input', 'output']) {
      expect(screen.getByTestId(id)).toHaveClass(custom);
    }
    expect(screen.getByRole('button')).toHaveClass(custom);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-input' } as unknown as Record<string, never>;
    render(
      <Tool.Root state="output-available" defaultOpen>
        <Tool.Content>
          <Tool.Input input={INPUT} data-testid="input" {...cast} />
        </Tool.Content>
      </Tool.Root>,
    );
    const input = screen.getByTestId('input');
    expect(input).toHaveClass('my-input');
    expect(input.className).toContain('tool__styles.section');
  });

  it('shows the error in the danger style', async () => {
    const rules = await stylexRules(require.resolve('./tool.styles.ts'));
    render(<WeatherTool state="output-error" defaultOpen />);
    const css = rulesFor(screen.getByText('The weather service did not answer.'), rules);
    expect(css).toMatch(/background-color:var\(/);
    expect(css).toMatch(/border-color:var\(/);
  });
});
