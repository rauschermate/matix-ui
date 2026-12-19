import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import * as stylex from '@stylexjs/stylex';
import { act, atomicClass, fireEvent, render, screen } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { Reasoning, durationInWords } from './reasoning';
import { CLOSE_DELAY, autoOpenReducer, type AutoOpenState } from './auto-open';

const testSx = stylex.create({ custom: { color: 'red' } });

function Thinking(props: Partial<React.ComponentProps<typeof Reasoning.Root>>) {
  return (
    <Reasoning.Root {...props}>
      <Reasoning.Trigger />
      <Reasoning.Content>The user asks for a short answer.</Reasoning.Content>
    </Reasoning.Root>
  );
}

const trigger = () => screen.getByRole('button');
const expectOpen = (open: boolean) =>
  expect(trigger()).toHaveAttribute('aria-expanded', String(open));

describe('autoOpenReducer', () => {
  const closed: AutoOpenState = { open: false, manual: false };

  it('opens when the stream starts and closes when it ends', () => {
    const open = autoOpenReducer(closed, { type: 'stream', streaming: true });
    expect(open).toEqual({ open: true, manual: false });
    expect(autoOpenReducer(open, { type: 'stream', streaming: false })).toEqual(closed);
  });

  it('keeps the state object when nothing changes', () => {
    expect(autoOpenReducer(closed, { type: 'stream', streaming: false })).toBe(closed);
  });

  it('marks a toggle as the choice of the reader', () => {
    expect(autoOpenReducer(closed, { type: 'toggle', open: true })).toEqual({
      open: true,
      manual: true,
    });
  });

  it('ignores the stream after a toggle', () => {
    const manual = { open: false, manual: true };
    expect(autoOpenReducer(manual, { type: 'stream', streaming: true })).toBe(manual);
    const kept = { open: true, manual: true };
    expect(autoOpenReducer(kept, { type: 'stream', streaming: false })).toBe(kept);
  });
});

describe('durationInWords', () => {
  it.each([
    [1000, '1 second'],
    [5000, '5 seconds'],
    [4600, '5 seconds'],
    [200, '1 second'],
    [59_000, '59 seconds'],
    [60_000, '1 minute'],
    [61_000, '1 minute 1 second'],
    [125_000, '2 minutes 5 seconds'],
    [180_000, '3 minutes'],
  ])('formats %s ms as "%s"', (ms, text) => {
    expect(durationInWords(ms)).toBe(text);
  });
});

describe('Reasoning titles', () => {
  it('shows "Thinking" while streaming, and shimmers', () => {
    render(<Thinking streaming />);
    expect(trigger()).toHaveAccessibleName('Thinking');
    expect(trigger()).toHaveAttribute('data-status', 'running');
  });

  it('shows the duration after the stream', () => {
    render(<Thinking duration={5000} />);
    expect(trigger()).toHaveAccessibleName('Thought for 5 seconds');
    expect(trigger()).toHaveAttribute('data-status', 'done');
  });

  it('formats long durations in minutes and seconds', () => {
    render(<Thinking duration={95_000} />);
    expect(trigger()).toHaveAccessibleName('Thought for 1 minute 35 seconds');
  });

  it('shows "Thought" without a duration', () => {
    render(<Thinking />);
    expect(trigger()).toHaveAccessibleName('Thought');
  });

  it('replaces each title with `labels`', () => {
    const labels = {
      thinking: 'Denkt nach',
      thought: 'Nachgedacht',
      thoughtFor: (ms: number) => `${ms / 1000} Sekunden nachgedacht`,
    };
    const { rerender, unmount } = render(
      <Reasoning.Root streaming>
        <Reasoning.Trigger labels={labels} />
      </Reasoning.Root>,
    );
    expect(trigger()).toHaveAccessibleName('Denkt nach');
    rerender(
      <Reasoning.Root duration={7000}>
        <Reasoning.Trigger labels={labels} />
      </Reasoning.Root>,
    );
    expect(trigger()).toHaveAccessibleName('7 Sekunden nachgedacht');
    unmount();
    render(
      <Reasoning.Root>
        <Reasoning.Trigger labels={labels} />
      </Reasoning.Root>,
    );
    expect(trigger()).toHaveAccessibleName('Nachgedacht');
  });

  it('replaces the title with children', () => {
    render(
      <Reasoning.Root streaming>
        <Reasoning.Trigger>Planning the answer</Reasoning.Trigger>
      </Reasoning.Root>,
    );
    expect(trigger()).toHaveAccessibleName('Planning the answer');
  });

  it('renders a custom icon', () => {
    render(
      <Reasoning.Root>
        <Reasoning.Trigger icon={<svg data-testid="brain" />} />
      </Reasoning.Root>,
    );
    expect(screen.getByTestId('brain').closest('[aria-hidden]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });
});

describe('Reasoning measured duration', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('measures the stream when there is no `duration`', () => {
    const { rerender } = render(<Thinking streaming />);
    act(() => vi.advanceTimersByTime(3000));
    rerender(<Thinking streaming={false} />);
    expect(trigger()).toHaveTextContent('Thought for 3 seconds');
  });

  it('prefers a passed `duration`', () => {
    const { rerender } = render(<Thinking streaming />);
    act(() => vi.advanceTimersByTime(3000));
    rerender(<Thinking streaming={false} duration={9000} />);
    expect(trigger()).toHaveTextContent('Thought for 9 seconds');
  });

  it('shows "Thought" when it mounts without a stream', () => {
    render(<Thinking streaming={false} />);
    expect(trigger()).toHaveTextContent(/^Thought$/);
  });

  it('measures each new stream', () => {
    const { rerender } = render(<Thinking streaming />);
    act(() => vi.advanceTimersByTime(3000));
    rerender(<Thinking streaming={false} />);
    rerender(<Thinking streaming />);
    act(() => vi.advanceTimersByTime(5000));
    rerender(<Thinking streaming={false} />);
    expect(trigger()).toHaveTextContent('Thought for 5 seconds');
  });
});

describe('Reasoning auto-open', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
  const click = () => fireEvent.click(trigger());

  it('starts closed for a finished stream and open for a live one', () => {
    const { unmount } = render(<Thinking duration={3000} />);
    expectOpen(false);
    unmount();
    render(<Thinking streaming />);
    expectOpen(true);
    expect(screen.getByText('The user asks for a short answer.')).toBeInTheDocument();
  });

  it('opens when the stream starts and closes after a delay when it ends', () => {
    const { rerender } = render(<Thinking />);
    expectOpen(false);
    rerender(<Thinking streaming />);
    expectOpen(true);
    rerender(<Thinking duration={4000} />);
    expect(trigger()).toHaveAccessibleName('Thought for 4 seconds');
    expectOpen(true);
    wait(CLOSE_DELAY - 1);
    expectOpen(true);
    wait(1);
    expectOpen(false);
  });

  it('stays open when a new stream starts during the delay', () => {
    const { rerender } = render(<Thinking streaming />);
    rerender(<Thinking />);
    wait(CLOSE_DELAY / 2);
    rerender(<Thinking streaming />);
    wait(CLOSE_DELAY * 2);
    expectOpen(true);
  });

  it('keeps the panel closed after the reader closes it during the stream', () => {
    const { rerender } = render(<Thinking streaming />);
    click();
    expectOpen(false);
    rerender(<Thinking duration={2000} />);
    wait(CLOSE_DELAY);
    expectOpen(false);
    rerender(<Thinking streaming />);
    expectOpen(false);
  });

  it('keeps the panel open after the reader opens it again during the stream', () => {
    const { rerender } = render(<Thinking streaming />);
    click();
    click();
    expectOpen(true);
    rerender(<Thinking duration={2000} />);
    wait(CLOSE_DELAY);
    expectOpen(true);
  });

  it('keeps the panel open when the reader opens it after the stream', () => {
    const { rerender } = render(<Thinking streaming />);
    rerender(<Thinking duration={2000} />);
    wait(CLOSE_DELAY);
    expectOpen(false);
    click();
    rerender(<Thinking streaming />);
    rerender(<Thinking duration={3000} />);
    wait(CLOSE_DELAY);
    expectOpen(true);
  });

  it('keeps the choice of the reader during the delay', () => {
    const { rerender } = render(<Thinking streaming />);
    rerender(<Thinking duration={2000} />);
    wait(CLOSE_DELAY / 2);
    click();
    click();
    wait(CLOSE_DELAY);
    expectOpen(true);
  });

  it('keeps a stream that never changes closed with `defaultOpen={false}`', () => {
    render(<Thinking streaming defaultOpen={false} />);
    expectOpen(false);
  });

  it('opens a finished stream with `defaultOpen`', () => {
    render(<Thinking defaultOpen />);
    expectOpen(true);
  });

  it('follows controlled `open` and ignores the stream', () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<Thinking open={false} onOpenChange={onOpenChange} />);
    rerender(<Thinking open={false} onOpenChange={onOpenChange} streaming />);
    expectOpen(false);
    rerender(<Thinking open onOpenChange={onOpenChange} />);
    wait(CLOSE_DELAY);
    expectOpen(true);
    expect(onOpenChange).not.toHaveBeenCalled();
    click();
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    expectOpen(true);
  });

  it('calls onOpenChange on a toggle in uncontrolled mode', () => {
    const onOpenChange = vi.fn();
    render(<Thinking onOpenChange={onOpenChange} />);
    click();
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expectOpen(true);
  });
});

describe('Reasoning content', () => {
  it('marks the root while streaming', () => {
    const { container, rerender } = render(<Thinking streaming />);
    expect(container.firstElementChild).toHaveAttribute('data-streaming');
    rerender(<Thinking />);
    expect(container.firstElementChild).not.toHaveAttribute('data-streaming');
  });

  it('is not a list item when it stands alone', () => {
    render(<Thinking streaming />);
    expect(screen.queryByRole('listitem')).toBeNull();
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('opens and closes with Enter and Space', async () => {
    const { user } = render(<Thinking />);
    await user.tab();
    expect(trigger()).toHaveFocus();
    await user.keyboard('{Enter}');
    expectOpen(true);
    await user.keyboard(' ');
    expectOpen(false);
  });

  it('scrolls past `maxHeight` in a focusable region that follows the stream', async () => {
    const rules = await stylexRules(require.resolve('./reasoning.styles.ts'));
    const { rerender } = render(
      <Reasoning.Root streaming>
        <Reasoning.Content maxHeight={160}>Long text</Reasoning.Content>
      </Reasoning.Root>,
    );
    const region = screen.getByRole('region', { name: 'Reasoning' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(region.style.getPropertyValue('--mtx-reasoning-max-height')).toBe('160px');
    expect(rulesFor(region, rules)).toContain('flex-direction:column-reverse');
    rerender(
      <Reasoning.Root defaultOpen>
        <Reasoning.Content maxHeight="20lh">Long text</Reasoning.Content>
      </Reasoning.Root>,
    );
    expect(screen.getByRole('region')).toHaveStyle({ '--mtx-reasoning-max-height': '20lh' });
    expect(rulesFor(screen.getByRole('region'), rules)).not.toContain('column-reverse');
  });

  it('adds no region without `maxHeight`', () => {
    render(<Thinking streaming />);
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div>
        <Thinking streaming />
        <Reasoning.Root defaultOpen duration={3000}>
          <Reasoning.Trigger />
          <Reasoning.Content maxHeight={120}>Text</Reasoning.Content>
        </Reasoning.Root>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('applies sx to every part', () => {
    const { container } = render(
      <Reasoning.Root sx={testSx.custom} defaultOpen data-testid="root">
        <Reasoning.Trigger sx={testSx.custom} />
        <Reasoning.Content sx={testSx.custom} data-testid="content">
          Text
        </Reasoning.Content>
      </Reasoning.Root>,
    );
    const custom = atomicClass(testSx.custom);
    expect(screen.getByTestId('root')).toHaveClass(custom);
    expect(trigger()).toHaveClass(custom);
    expect(screen.getByTestId('content')).toHaveClass(custom);
    expect(container.querySelectorAll(`.${custom}`)).toHaveLength(3);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-reasoning' } as unknown as Record<string, never>;
    render(
      <Reasoning.Root {...cast} data-testid="root">
        <Reasoning.Trigger />
      </Reasoning.Root>,
    );
    const root = screen.getByTestId('root');
    expect(root).toHaveClass('my-reasoning');
    expect(root.className).toContain('trace__styles.item');
  });
});
