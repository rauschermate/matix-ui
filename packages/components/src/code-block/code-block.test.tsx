import * as stylex from '@stylexjs/stylex';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, atomicClass, render, runAxe, screen, waitFor } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { CodeBlock } from './code-block';

const probe = stylex.create({ accent: { outlineColor: 'rebeccapurple' } });

const code = `const a = 1;\nconst b = 2;\nconsole.log(a + b);`;

function Example({ value }: { value?: string }) {
  return (
    <CodeBlock.Root>
      <CodeBlock.Header>
        <CodeBlock.Title>sum.ts</CodeBlock.Title>
        <CodeBlock.Actions>
          <CodeBlock.CopyButton value={value} />
        </CodeBlock.Actions>
      </CodeBlock.Header>
      <CodeBlock.Content lineNumbers>{code}</CodeBlock.Content>
    </CodeBlock.Root>
  );
}

function lines(container: HTMLElement) {
  return container.querySelectorAll('[data-code-block-content] > *');
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('CodeBlock', () => {
  it('renders a string as one line each, in pre > code', () => {
    const { container } = render(<CodeBlock.Content>{code}</CodeBlock.Content>);
    expect(container.querySelector('pre > code')).toBeInTheDocument();
    expect(lines(container)).toHaveLength(3);
    expect(container.querySelector('code')!.textContent).toBe(`${code}\n`);
  });

  it('drops one trailing newline and splits CRLF', () => {
    const { container } = render(<CodeBlock.Content>{'a\r\nb\n'}</CodeBlock.Content>);
    expect(lines(container)).toHaveLength(2);
  });

  it('renders an empty string as one empty line', () => {
    const { container } = render(<CodeBlock.Content>{''}</CodeBlock.Content>);
    expect(lines(container)).toHaveLength(1);
  });

  it('renders children as they are', () => {
    render(
      <CodeBlock.Content>
        <span data-testid="token">const</span>
      </CodeBlock.Content>,
    );
    expect(screen.getByTestId('token').parentElement!.tagName).toBe('CODE');
  });

  it('keeps code left to right', () => {
    const { container } = render(<CodeBlock.Content>{code}</CodeBlock.Content>);
    expect(container.querySelector('pre')).toHaveAttribute('dir', 'ltr');
  });

  it('makes the scroll region focusable and named when it can scroll', () => {
    render(<CodeBlock.Content>{code}</CodeBlock.Content>);
    const region = screen.getByRole('region', { name: 'Code' });
    expect(region).toHaveAttribute('tabindex', '0');
  });

  it('takes a label for the scroll region', () => {
    render(<CodeBlock.Content aria-label="sum.ts">{code}</CodeBlock.Content>);
    expect(screen.getByRole('region', { name: 'sum.ts' })).toBeInTheDocument();
  });

  it('leaves a wrapped block without a height limit out of the tab order', () => {
    const { container } = render(<CodeBlock.Content wrap>{code}</CodeBlock.Content>);
    const pre = container.querySelector('pre')!;
    expect(pre).not.toHaveAttribute('tabindex');
    expect(pre).not.toHaveAttribute('role');
  });

  it('keeps a wrapped block with a height limit in the tab order', async () => {
    const { user } = render(
      <CodeBlock.Content wrap maxHeight={120}>
        {code}
      </CodeBlock.Content>,
    );
    await user.tab();
    expect(screen.getByRole('region')).toHaveFocus();
  });

  it('sets the first line number, gutter width, and height limit', () => {
    const { container } = render(
      <CodeBlock.Content lineNumbers startLine={98} maxHeight={200}>
        {code}
      </CodeBlock.Content>,
    );
    const pre = container.querySelector('pre')!;
    expect(pre.style.getPropertyValue('--mtx-code-start')).toBe('97');
    expect(pre.style.getPropertyValue('--mtx-code-digits')).toBe('3');
    expect(pre.style.getPropertyValue('--mtx-code-max-height')).toBe('200px');
  });

  it('sets no inline style by default', () => {
    const { container } = render(<CodeBlock.Content>{code}</CodeBlock.Content>);
    expect(container.querySelector('pre')).not.toHaveAttribute('style');
  });

  it('renders line variants as ins, del, and mark', () => {
    const { container } = render(
      <CodeBlock.Content>
        <CodeBlock.Line>same</CodeBlock.Line>
        <CodeBlock.Line variant="removed">old</CodeBlock.Line>
        <CodeBlock.Line variant="added">new</CodeBlock.Line>
        <CodeBlock.Line variant="highlighted">focus</CodeBlock.Line>
      </CodeBlock.Content>,
    );
    expect([...lines(container)].map((l) => l.tagName)).toEqual(['SPAN', 'DEL', 'INS', 'MARK']);
    expect(container.querySelector('code')!.textContent).toBe('same\nold\nnew\nfocus\n');
  });

  it('passes axe', async () => {
    const { container } = render(
      <>
        <Example />
        <CodeBlock.Root size="sm">
          <CodeBlock.Content wrap>
            <CodeBlock.Line variant="removed">old</CodeBlock.Line>
            <CodeBlock.Line variant="added">new</CodeBlock.Line>
            <CodeBlock.Line variant="highlighted">focus</CodeBlock.Line>
          </CodeBlock.Content>
        </CodeBlock.Root>
      </>,
    );
    expect(await runAxe(container)).toHaveNoViolations();
  });

  it('forwards sx and an incoming className on each part', () => {
    const accent = atomicClass(probe.accent);
    const cls = (className: string) => ({ className }) as unknown as Record<string, never>;
    const { container } = render(
      <CodeBlock.Root sx={probe.accent} {...cls('root')} data-testid="root">
        <CodeBlock.Header sx={probe.accent} {...cls('header')} />
        <CodeBlock.Title sx={probe.accent} {...cls('title')} />
        <CodeBlock.Actions sx={probe.accent} {...cls('actions')} />
        <CodeBlock.Content sx={probe.accent} {...cls('content')}>
          <CodeBlock.Line sx={probe.accent} {...cls('line')}>
            x
          </CodeBlock.Line>
        </CodeBlock.Content>
      </CodeBlock.Root>,
    );
    for (const name of ['root', 'header', 'title', 'actions', 'content', 'line']) {
      const el = container.querySelector(`.${name}`)!;
      expect(el, name).toHaveClass(accent);
      expect(el.className.split(' ').length, name).toBeGreaterThan(2);
    }
    expect(screen.getByTestId('root')).toHaveAttribute('data-code-block');
  });
});

describe('CodeBlock.CopyButton', () => {
  it('copies the block text without line numbers', async () => {
    const { user } = render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(await navigator.clipboard.readText()).toBe(code);
  });

  it('copies `value` when given', async () => {
    const { user } = render(<Example value="bun add x" />);
    await user.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(await navigator.clipboard.readText()).toBe('bun add x');
  });

  it('announces the copy and resets after 2 seconds', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user } = render(<Example />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('');
    await user.click(screen.getByRole('button', { name: 'Copy code' }));
    // The clipboard write is async, so the text can land after the click resolves.
    await waitFor(() => expect(status).toHaveTextContent('Copied'));
    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(status).toHaveTextContent('');
  });

  it('works from the keyboard', async () => {
    const { user } = render(<Example />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Copy code' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent('Copied');
  });

  it('does not throw when the clipboard rejects', async () => {
    const { user } = render(<Example />);
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    await user.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('takes labels and icons', async () => {
    const { user } = render(
      <CodeBlock.Root>
        <CodeBlock.CopyButton
          value="x"
          labels={{ copy: 'Copier', copied: 'Copié' }}
          icons={{ copy: <svg data-testid="copy" />, copied: <svg data-testid="copied" /> }}
        />
      </CodeBlock.Root>,
    );
    expect(screen.getByTestId('copy')).toBeInTheDocument();
    expect(screen.getByTestId('copied')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Copier' }));
    expect(screen.getByRole('status')).toHaveTextContent('Copié');
  });

  it('swaps the icons with a transition that reduced motion turns off', async () => {
    const rules = await stylexRules(require.resolve('./code-block.styles.ts'));
    const { container } = render(<CodeBlock.CopyButton value="x" />);
    for (const svg of container.querySelectorAll('svg')) {
      const css = rulesFor(svg.parentElement!, rules);
      expect(css).toContain('transition-property:opacity,transform');
      expect(css).toMatch(/prefers-reduced-motion: reduce\)\{[^}]*transition-duration:0s/);
    }
  });

  it('sets a color-scheme that follows the forced appearance, then the OS', async () => {
    const rules = await stylexRules(require.resolve('./code-block.styles.ts'));
    const { container } = render(<CodeBlock.Root />);
    const css = rulesFor(container.firstElementChild!, rules);
    expect(css).toContain('color-scheme:var(--mtx-color-scheme,light)');
    expect(css).toMatch(
      /prefers-color-scheme: dark\)\{[^}]*color-scheme:var\(--mtx-color-scheme,dark\)/,
    );
  });

  it('calls onClick and skips the copy when it prevents the default', async () => {
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    const { user } = render(
      <CodeBlock.Root>
        <CodeBlock.CopyButton value="x" onClick={onClick} />
      </CodeBlock.Root>,
    );
    await user.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole('status')).toHaveTextContent('');
  });
});
