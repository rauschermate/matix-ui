import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, atomicClass, render, runAxe, screen, waitFor } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { CodeBlock } from '../code-block';
import { Message } from './message';

const probe = stylex.create({ accent: { outlineColor: 'rebeccapurple' } });

async function rules() {
  return stylexRules(require.resolve('./message.styles.ts'));
}

const Icon = () => <svg aria-hidden="true" />;

function Turn({ from = 'assistant' }: { from?: 'user' | 'assistant' }) {
  return (
    <Message.Root from={from}>
      <Message.Content>
        <p>First paragraph.</p>
        <p>Second paragraph.</p>
      </Message.Content>
      <Message.Footer>
        <Message.Actions>
          <Message.CopyAction />
          <Message.Action label="Retry">
            <Icon />
          </Message.Action>
          <Message.Action label="Good response" defaultPressed={false}>
            <Icon />
          </Message.Action>
        </Message.Actions>
        <span>12:04</span>
      </Message.Footer>
    </Message.Root>
  );
}

function content(container: HTMLElement) {
  return container.querySelector<HTMLElement>('[data-message-content]')!;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Message', () => {
  it('marks the side with data-from, assistant by default', () => {
    const { container, rerender } = render(<Message.Root />);
    expect(container.firstElementChild).toHaveAttribute('data-from', 'assistant');
    rerender(<Message.Root from="user" />);
    expect(container.firstElementChild).toHaveAttribute('data-from', 'user');
  });

  it('starts with hidden text that names the speaker', () => {
    const { container, rerender } = render(<Message.Root from="user">Hi</Message.Root>);
    expect(container.firstElementChild).toHaveTextContent(/^You:Hi$/);
    rerender(<Message.Root label="Claude">Hello</Message.Root>);
    expect(container.firstElementChild).toHaveTextContent(/^Claude:Hello$/);
  });

  it('makes the user turn a bubble at the inline end through data-from', async () => {
    const message = await rules();
    const { container } = render(<Turn from="user" />);
    const css = rulesFor(content(container), message);
    expect(css).toMatch(/\[data-from="user"\][^{]*\{background-color:var\(/);
    expect(css).toMatch(/\[data-from="user"\][^{]*\{align-self:flex-end/);
    expect(css).toMatch(/\[data-from="user"\][^{]*\{max-width:80%/);
    const footer = rulesFor(container.querySelector('[data-message-content] + div')!, message);
    expect(footer).toMatch(/\[data-from="user"\][^{]*\{align-self:flex-end/);
  });

  it('wraps long words in the content', async () => {
    const message = await rules();
    const { container } = render(<Turn />);
    expect(rulesFor(content(container), message)).toContain('overflow-wrap:anywhere');
  });

  describe('Content', () => {
    async function proseCss() {
      const message = await rules();
      const { container } = render(<Turn />);
      return rulesFor(content(container).firstElementChild!, message);
    }

    it('puts the prose rules on an inner element, so sx cannot replace them', () => {
      const { container } = render(
        <Message.Content sx={probe.accent}>
          <p>Text</p>
        </Message.Content>,
      );
      const outer = container.firstElementChild!;
      expect(outer).toHaveClass(atomicClass(probe.accent));
      expect(outer.firstElementChild!.tagName).toBe('DIV');
      expect(outer.firstElementChild).not.toHaveClass(atomicClass(probe.accent));
      expect(screen.getByText('Text').parentElement).toBe(outer.firstElementChild);
    });

    it('removes the outer margin of the first and the last child', async () => {
      const css = await proseCss();
      expect(css).toMatch(/:is\(\*\) > :first-child[^{]*\{margin-top:0\}/);
      expect(css).toMatch(/:is\(\*\) > :last-child[^{]*\{margin-bottom:0\}/);
    });

    it('spaces blocks, with more space before a heading and less after it', async () => {
      const css = await proseCss();
      expect(css).toMatch(/:is\(\*\) > \*\{margin-top:\.75em\}/);
      expect(css).toMatch(/> :is\(h1, h2, h3, h4, h5, h6\)\{margin-top:1\.5em\}/);
      expect(css).toMatch(/\+ :not\(:is\(h1[^{]*\{margin-top:\.5em\}/);
    });

    it('styles plain elements only, so a component with a class keeps its look', async () => {
      const css = await proseCss();
      for (const element of ['pre', 'table', 'blockquote', 'a', 'ul']) {
        expect(css, element).toMatch(new RegExp(`${element}:not\\(\\[class\\]\\)`));
      }
      expect(css).toMatch(/:not\(pre\) > code:not\(\[class\]\)\{background-color:color-mix/);
    });

    it('lets a wide table scroll on the inline axis', async () => {
      const css = await proseCss();
      expect(css).toMatch(/table:not\(\[class\]\)[^{]*\{display:block/);
      expect(css).toMatch(/table:not\(\[class\]\)[^{]*\{overflow-x:auto/);
      expect(css).toMatch(/table:not\(\[class\]\)[^{]*\{max-width:100%/);
      expect(css).toMatch(/table:not\(\[class\]\)[^{]*\{overflow-wrap:normal/);
    });

    it('holds a CodeBlock as a child block', () => {
      render(
        <Message.Root>
          <Message.Content>
            <p>Run it:</p>
            <CodeBlock.Root>
              <CodeBlock.Content>bun add x</CodeBlock.Content>
            </CodeBlock.Root>
          </Message.Content>
        </Message.Root>,
      );
      expect(
        screen.getByRole('region', { name: 'Code' }).closest('[data-message-content]'),
      ).not.toBeNull();
    });
  });

  describe('Avatar', () => {
    it('renders the library avatar, small and decorative by default', () => {
      const { container } = render(
        <Message.Root>
          <Message.Avatar fallback="AI" />
        </Message.Root>,
      );
      const avatar = container.querySelector('[data-message-avatar]')!;
      expect(avatar).toHaveAttribute('aria-hidden', 'true');
      expect(avatar).toHaveTextContent('AI');
    });

    it('takes a name', () => {
      render(<Message.Avatar fallback="AI" alt="Assistant" />);
      expect(screen.getByRole('img', { name: 'Assistant' })).toBeInTheDocument();
    });

    it('reserves room for the avatar only when there is one', async () => {
      const message = await rules();
      const { container } = render(<Message.Root />);
      expect(rulesFor(container.firstElementChild!, message)).toMatch(
        /:has\(> \[data-message-avatar\]\)[^{]*\{padding-inline-start:calc\(/,
      );
    });
  });

  describe('Action', () => {
    it('uses the label as the accessible name and the tooltip', async () => {
      const { user } = render(<Turn />);
      const retry = screen.getByRole('button', { name: 'Retry' });
      await user.hover(retry);
      await waitFor(() => expect(screen.getByText('Retry')).toBeInTheDocument());
    });

    it('shows the tooltip on keyboard focus', async () => {
      const { user } = render(
        <Message.Actions>
          <Message.Action label="Retry">
            <Icon />
          </Message.Action>
        </Message.Actions>,
      );
      await user.tab();
      expect(screen.getByRole('button', { name: 'Retry' })).toHaveFocus();
      await waitFor(() => expect(screen.getByText('Retry')).toBeInTheDocument());
    });

    it('is a plain button without a pressed state', () => {
      render(<Turn />);
      expect(screen.getByRole('button', { name: 'Retry' })).not.toHaveAttribute('aria-pressed');
    });

    it('toggles aria-pressed with a click and with the keyboard', async () => {
      const { user } = render(<Turn />);
      const good = screen.getByRole('button', { name: 'Good response' });
      expect(good).toHaveAttribute('aria-pressed', 'false');
      await user.click(good);
      expect(good).toHaveAttribute('aria-pressed', 'true');
      good.focus();
      await user.keyboard(' ');
      expect(good).toHaveAttribute('aria-pressed', 'false');
      await user.keyboard('{Enter}');
      expect(good).toHaveAttribute('aria-pressed', 'true');
    });

    it('supports a controlled pressed state, for one rating of two', async () => {
      function Rating() {
        const [rating, setRating] = useState<'up' | 'down' | null>(null);
        return (
          <Message.Actions>
            <Message.Action
              label="Good response"
              pressed={rating === 'up'}
              onPressedChange={(on) => setRating(on ? 'up' : null)}
            >
              <Icon />
            </Message.Action>
            <Message.Action
              label="Bad response"
              pressed={rating === 'down'}
              onPressedChange={(on) => setRating(on ? 'down' : null)}
            >
              <Icon />
            </Message.Action>
          </Message.Actions>
        );
      }
      const { user } = render(<Rating />);
      const up = screen.getByRole('button', { name: 'Good response' });
      const down = screen.getByRole('button', { name: 'Bad response' });
      await user.click(up);
      expect(up).toHaveAttribute('aria-pressed', 'true');
      await user.click(down);
      expect(up).toHaveAttribute('aria-pressed', 'false');
      expect(down).toHaveAttribute('aria-pressed', 'true');
    });

    it('calls onClick on a plain and on a toggle action', async () => {
      const onClick = vi.fn();
      const { user } = render(
        <Message.Actions>
          <Message.Action label="Retry" onClick={onClick}>
            <Icon />
          </Message.Action>
          <Message.Action label="Good response" defaultPressed={false} onClick={onClick}>
            <Icon />
          </Message.Action>
        </Message.Actions>,
      );
      await user.click(screen.getByRole('button', { name: 'Retry' }));
      await user.click(screen.getByRole('button', { name: 'Good response' }));
      expect(onClick).toHaveBeenCalledTimes(2);
      expect(screen.getByRole('button', { name: 'Good response' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });

    it('marks a pressed action with a fill that forced colors keeps', async () => {
      const message = await rules();
      const { user } = render(<Turn />);
      const good = screen.getByRole('button', { name: 'Good response' });
      await user.click(good);
      expect(rulesFor(good, message)).toMatch(/forced-colors: active\)[^{]*\{[^}]*Highlight/);
    });
  });

  describe('CopyAction', () => {
    it('copies `value` when given', async () => {
      const { user } = render(<Message.CopyAction value="**raw** markdown" />);
      await user.click(screen.getByRole('button', { name: 'Copy' }));
      expect(await navigator.clipboard.readText()).toBe('**raw** markdown');
    });

    it('copies the text of its Message.Content without a value', async () => {
      const { user } = render(<Turn />);
      await user.click(screen.getByRole('button', { name: 'Copy' }));
      expect(await navigator.clipboard.readText()).toBe('First paragraph.Second paragraph.');
    });

    it('announces the copy, shows it in the tooltip, and resets after 2 seconds', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      const { user } = render(<Turn />);
      const status = screen.getByRole('status');
      expect(status).toHaveTextContent('');
      const copy = screen.getByRole('button', { name: 'Copy' });
      await user.click(copy);
      await waitFor(() => expect(status).toHaveTextContent('Copied'));
      expect(copy).toHaveAccessibleName('Copy');
      await act(() => vi.advanceTimersByTimeAsync(2000));
      await waitFor(() => expect(status).toHaveTextContent(''));
    });

    it('shows "Copied" in the tooltip after a copy from the keyboard', async () => {
      const { user } = render(
        <Message.Actions>
          <Message.CopyAction value="x" />
        </Message.Actions>,
      );
      await user.tab();
      await waitFor(() => expect(screen.getByText('Copy')).toBeInTheDocument());
      await user.keyboard('{Enter}');
      await waitFor(() => expect(screen.getAllByText('Copied').length).toBe(2));
    });

    it('takes labels and icons', async () => {
      const { user } = render(
        <Message.CopyAction
          value="x"
          labels={{ copy: 'Copier', copied: 'Copié' }}
          icons={{ copy: <svg data-testid="copy" />, copied: <svg data-testid="copied" /> }}
        />,
      );
      expect(screen.getByTestId('copy')).toBeInTheDocument();
      expect(screen.getByTestId('copied')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Copier' }));
      await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Copié'));
    });

    it('skips the copy when onClick prevents the default', async () => {
      const { user } = render(
        <Message.CopyAction value="x" onClick={(event) => event.preventDefault()} />,
      );
      await user.click(screen.getByRole('button', { name: 'Copy' }));
      expect(screen.getByRole('status')).toHaveTextContent('');
    });

    it('does not throw when the clipboard rejects', async () => {
      const { user } = render(<Message.CopyAction value="x" />);
      vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
      await user.click(screen.getByRole('button', { name: 'Copy' }));
      expect(screen.getByRole('status')).toHaveTextContent('');
    });
  });

  describe('Actions', () => {
    it('shows the row by default', async () => {
      const message = await rules();
      const { container } = render(<Message.Actions data-testid="row" />);
      expect(rulesFor(container.firstElementChild!, message)).not.toContain('opacity');
    });

    it('with reveal="hover", hides the row only where a pointer can hover', async () => {
      const message = await rules();
      render(<Message.Actions data-testid="row" reveal="hover" />);
      const css = rulesFor(screen.getByTestId('row'), message);
      expect(css).toMatch(/@media \(hover: hover\) and \(pointer: fine\)\{[^{]*\{opacity:0\}/);
      expect(css).toMatch(/:hover \*\)[^{]*\{opacity:1\}/);
      expect(css).toMatch(/:focus-within \*\)[^{]*\{opacity:1\}/);
      expect(css).toMatch(/:has\(\[aria-pressed="true"\]\)[^{]*\{opacity:1\}/);
      expect(css).toMatch(/reduce\)\{[^{]*\{transition-duration:0s/);
    });

    it('keeps hidden actions in the tab order', async () => {
      const { user } = render(
        <Message.Root>
          <Message.Actions reveal="hover">
            <Message.Action label="Retry">
              <Icon />
            </Message.Action>
          </Message.Actions>
        </Message.Root>,
      );
      await user.tab();
      expect(screen.getByRole('button', { name: 'Retry' })).toHaveFocus();
    });
  });

  describe('motion', () => {
    it('does not animate by default', async () => {
      const message = await rules();
      const { container } = render(<Message.Root />);
      expect(rulesFor(container.firstElementChild!, message)).not.toContain('animation-name');
    });

    it('fades and rises a new turn with `animate`, and reduced motion turns it off', async () => {
      const message = await rules();
      const { container } = render(<Message.Root animate />);
      const css = rulesFor(container.firstElementChild!, message);
      expect(css).toMatch(/animation-name:[a-z0-9-]+/);
      expect(css).toMatch(/reduce\)\{[^{]*\{animation-name:none/);
    });
  });

  it('passes axe for a user turn and an assistant turn', async () => {
    const { container } = render(
      <>
        <Turn from="user" />
        <Message.Root>
          <Message.Avatar fallback="AI" />
          <Message.Content>
            <h2>Title</h2>
            <ul>
              <li>One</li>
            </ul>
            <table>
              <thead>
                <tr>
                  <th>A</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>1</td>
                </tr>
              </tbody>
            </table>
          </Message.Content>
        </Message.Root>
      </>,
    );
    expect(await runAxe(container)).toHaveNoViolations();
  });

  it('forwards sx and an incoming className on each part', () => {
    const accent = atomicClass(probe.accent);
    const cls = (className: string) => ({ className }) as unknown as Record<string, never>;
    const { container } = render(
      <Message.Root sx={probe.accent} {...cls('root')}>
        <Message.Avatar sx={probe.accent} {...cls('avatar')} fallback="AI" />
        <Message.Content sx={probe.accent} {...cls('content')} />
        <Message.Footer sx={probe.accent} {...cls('footer')}>
          <Message.Actions sx={probe.accent} {...cls('actions')}>
            <Message.Action label="Retry" sx={probe.accent} {...cls('action')}>
              <Icon />
            </Message.Action>
            <Message.Action label="Good" defaultPressed sx={probe.accent} {...cls('toggle')}>
              <Icon />
            </Message.Action>
            <Message.CopyAction value="x" sx={probe.accent} {...cls('copy')} />
          </Message.Actions>
        </Message.Footer>
      </Message.Root>,
    );
    for (const name of [
      'root',
      'avatar',
      'content',
      'footer',
      'actions',
      'action',
      'toggle',
      'copy',
    ]) {
      const el = container.querySelector(`.${name}`)!;
      expect(el, name).toHaveClass(accent);
      expect(el.className.split(' ').length, name).toBeGreaterThan(2);
    }
  });
});
