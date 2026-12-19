import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen } from '../test-utils';
import { Terminal } from './terminal';
import { cleanOutput } from './clean-output';
import { styles } from './terminal.styles';

const CURSOR = '[class*="terminal__styles.cursor"]';
const testSx = stylex.create({ custom: { color: 'red' } });

function Run({
  output = 'ok\n',
  streaming,
  exitCode,
  defaultOpen,
  autoScroll,
}: {
  output?: string;
  streaming?: boolean;
  exitCode?: number | null;
  defaultOpen?: boolean;
  autoScroll?: boolean;
}) {
  return (
    <Terminal.Root
      output={output}
      streaming={streaming}
      exitCode={exitCode}
      defaultOpen={defaultOpen}
      autoScroll={autoScroll}
    >
      <Terminal.Trigger>
        <Terminal.Title>bun test</Terminal.Title>
        <Terminal.Status />
      </Terminal.Trigger>
      <Terminal.Actions>
        <Terminal.CopyButton />
      </Terminal.Actions>
      <Terminal.Content />
    </Terminal.Root>
  );
}

const trigger = () => screen.getByRole('button', { expanded: undefined, name: /bun test/ });
const output = () => screen.getByRole('region', { name: 'Output' });

describe('cleanOutput', () => {
  it.each([
    ['colors', '\x1b[31mred\x1b[0m and \x1b[1;32mbold green\x1b[39;49m', 'red and bold green'],
    ['256 and true colors', '\x1b[38;5;196ma\x1b[48;2;10;20;30mb\x1b[m', 'ab'],
    ['cursor moves and erase', 'a\x1b[2K\x1b[1Gb\x1b[?25l\x1b[?25h', 'ab'],
    ['a window title (OSC with BEL)', '\x1b]0;title\x07text', 'text'],
    ['a link (OSC with ST)', '\x1b]8;;https://x.dev\x1b\\link\x1b]8;;\x1b\\', 'link'],
    ['a character set pick', '\x1b(Bplain\x1b[m', 'plain'],
    ['a two-byte escape', 'a\x1bMb\x1b7c\x1b8', 'abc'],
    ['plain text', 'no codes: [31m stays', 'no codes: [31m stays'],
  ])('removes %s', (_, input, expected) => {
    expect(cleanOutput(input)).toBe(expected);
  });

  it('applies a carriage return as an overwrite of the line', () => {
    expect(cleanOutput('progress 10%\rprogress 100%\ndone')).toBe('progress 100%\ndone');
    expect(cleanOutput('abcdef\rXY')).toBe('XYcdef');
  });

  it('keeps CRLF line ends as lines', () => {
    expect(cleanOutput('one\r\ntwo\r\n')).toBe('one\ntwo\n');
  });
});

describe('Terminal status', () => {
  it.each<[string, { streaming?: boolean; exitCode?: number | null }, string, string]>([
    ['streaming', { streaming: true }, 'running', 'Running'],
    ['streaming with an old exit code', { streaming: true, exitCode: 1 }, 'running', 'Running'],
    ['exit code 0', { exitCode: 0 }, 'done', 'Done'],
    ['no exit code', { exitCode: undefined }, 'done', 'Done'],
    ['a null exit code', { exitCode: null }, 'done', 'Done'],
    ['exit code 1', { exitCode: 1 }, 'error', 'Exit code 1'],
    ['exit code 127', { exitCode: 127 }, 'error', 'Exit code 127'],
  ])('maps %s to the %s status', (_, props, status, text) => {
    const { container } = render(<Run {...props} />);
    expect(container.firstElementChild).toHaveAttribute('data-status', status);
    expect(trigger()).toHaveAttribute('data-status', status);
    expect(trigger()).toHaveAccessibleName(new RegExp(`^${text},\\s?bun test$`));
    expect(trigger()).toHaveTextContent(text);
  });

  it('hides the visible status and the prompt from assistive technology', () => {
    render(<Run exitCode={2} />);
    expect(screen.getByText('Exit code 2', { selector: '[aria-hidden]' })).toBeInTheDocument();
    expect(screen.getByText('$')).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the command in a code element after the prompt', () => {
    render(<Run />);
    const code = screen.getByText('bun test');
    expect(code.tagName).toBe('CODE');
    expect(code).toHaveTextContent('$bun test');
  });

  it('takes a custom prompt', () => {
    render(
      <Terminal.Root>
        <Terminal.Trigger>
          <Terminal.Title prompt=">">dir</Terminal.Title>
        </Terminal.Trigger>
      </Terminal.Root>,
    );
    expect(screen.getByText('>')).toBeInTheDocument();
  });

  it('translates the status text with `labels`', () => {
    render(
      <Terminal.Root exitCode={3}>
        <Terminal.Trigger labels={{ exitCode: (code) => `Fehlercode ${code}` }}>
          <Terminal.Title>make</Terminal.Title>
          <Terminal.Status />
        </Terminal.Trigger>
      </Terminal.Root>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName(/^Fehlercode 3,\s?make$/);
    expect(screen.getByRole('button')).toHaveTextContent('Fehlercode 3');
  });

  it('renders a custom icon', () => {
    render(
      <Terminal.Root>
        <Terminal.Trigger icon={<svg data-testid="icon" />}>
          <Terminal.Title>ls</Terminal.Title>
        </Terminal.Trigger>
      </Terminal.Root>,
    );
    expect(screen.getByTestId('icon').closest('[aria-hidden]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });
});

describe('Terminal output', () => {
  it('shows the output without ANSI codes', () => {
    render(<Run output={'\x1b[32m✓\x1b[0m 3 pass\n\x1b[31m✗\x1b[0m 1 fail\n'} exitCode={1} />);
    expect(output().textContent).toBe('✓ 3 pass\n✗ 1 fail\n');
  });

  it('copies the clean output', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    render(<Run output={'\x1b[1mbold\x1b[0m\n'} />);
    await user.click(screen.getByRole('button', { name: 'Copy output' }));
    expect(writeText).toHaveBeenCalledWith('bold\n');
  });

  it('shows a cursor after the last line while streaming', () => {
    const { container, rerender } = render(<Run output={'one\ntwo'} streaming />);
    const cursor = container.querySelector(CURSOR);
    expect(cursor).not.toBeNull();
    expect(cursor).toHaveAttribute('aria-hidden', 'true');
    expect(cursor!.parentElement).toHaveTextContent('two');
    rerender(<Run output={'one\ntwo'} exitCode={0} />);
    expect(container.querySelector(CURSOR)).toBeNull();
  });

  it('puts the cursor on a new line after a trailing newline', () => {
    render(<Run output={'one\n'} streaming />);
    expect(output().querySelectorAll('[data-code-block-content] > span')).toHaveLength(2);
  });

  it('follows the end of the output by default, and not with `autoScroll={false}`', () => {
    const follow = atomicClass(styles.follow);
    const { rerender } = render(<Run />);
    expect(output()).toHaveClass(follow);
    rerender(<Run autoScroll={false} />);
    expect(output()).not.toHaveClass(follow);
  });

  it('caps the height of the output', () => {
    render(<Run />);
    expect(output().style.getPropertyValue('--mtx-code-max-height')).toBe('320px');
  });

  it('renders no output region before output or a stream', () => {
    render(<Run output="" defaultOpen />);
    expect(screen.queryByRole('region')).toBeNull();
  });
});

describe('Terminal open state', () => {
  it('is open at mount when there is output', () => {
    render(<Run />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
  });

  it('is closed at mount without output', () => {
    render(<Run output="" streaming />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens when the first output arrives', () => {
    const { rerender } = render(<Run output="" streaming />);
    rerender(<Run output="$ compiling" streaming />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
  });

  it('keeps the panel closed after the reader closes it', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Run output="a" streaming />);
    await user.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    rerender(<Run output={'a\nb'} streaming />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps `defaultOpen={false}` with output at mount', () => {
    render(<Run defaultOpen={false} />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens and closes with the keyboard', async () => {
    const user = userEvent.setup();
    render(<Run />);
    await user.tab();
    expect(trigger()).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard(' ');
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
  });

  it('supports controlled `open` with `onOpenChange`', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Terminal.Root output="x" open={false} onOpenChange={onOpenChange}>
        <Terminal.Trigger>
          <Terminal.Title>ls</Terminal.Title>
        </Terminal.Trigger>
      </Terminal.Root>,
    );
    await user.click(screen.getByRole('button'));
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Terminal accessibility', () => {
  it.each([
    ['running', { streaming: true }],
    ['done', { exitCode: 0 }],
    ['error', { exitCode: 1 }],
  ])('has no accessibility violations while %s', async (_, props) => {
    const { container } = render(<Run output={'line one\nline two\n'} {...props} />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('names the output region and lets the keyboard reach it', () => {
    render(<Run />);
    expect(output()).toHaveAttribute('tabindex', '0');
  });
});

describe('Terminal styles', () => {
  it('applies sx to every part', () => {
    render(
      <Terminal.Root output="x" sx={testSx.custom} data-testid="root">
        <Terminal.Trigger sx={testSx.custom}>
          <Terminal.Title sx={testSx.custom} data-testid="title">
            ls
          </Terminal.Title>
          <Terminal.Status sx={testSx.custom} data-testid="status" />
        </Terminal.Trigger>
        <Terminal.Actions sx={testSx.custom} data-testid="actions">
          <Terminal.CopyButton sx={testSx.custom} />
        </Terminal.Actions>
        <Terminal.Content sx={testSx.custom} data-testid="content" />
      </Terminal.Root>,
    );
    const custom = atomicClass(testSx.custom);
    for (const id of ['root', 'title', 'status', 'actions', 'content']) {
      expect(screen.getByTestId(id)).toHaveClass(custom);
    }
    expect(screen.getByRole('button', { name: /ls/ })).toHaveClass(custom);
    expect(screen.getByRole('button', { name: 'Copy output' })).toHaveClass(custom);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-title' } as unknown as Record<string, never>;
    render(
      <Terminal.Root>
        <Terminal.Trigger>
          <Terminal.Title data-testid="title" {...cast}>
            ls
          </Terminal.Title>
        </Terminal.Trigger>
      </Terminal.Root>,
    );
    const title = screen.getByTestId('title');
    expect(title).toHaveClass('my-title');
    expect(title).toHaveClass(atomicClass(styles.title));
  });
});
