import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen, within } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { Sources } from './sources';
import { hostName } from '../_utils/host-name';

const testSx = stylex.create({ custom: { color: 'red' } });

function List(props: { defaultOpen?: boolean }) {
  return (
    <Sources.Root defaultOpen={props.defaultOpen}>
      <Sources.Trigger count={2} />
      <Sources.Content>
        <Sources.Source href="https://www.nature.com/articles/abc" title="Ocean heat in 2024" />
        <Sources.Source href="https://en.wikipedia.org/wiki/Gulf_Stream" />
      </Sources.Content>
    </Sources.Root>
  );
}

describe('hostName', () => {
  it.each([
    ['https://www.nature.com/articles/abc', 'nature.com'],
    ['https://en.wikipedia.org/wiki/Gulf_Stream', 'en.wikipedia.org'],
    ['http://localhost:3000/a', 'localhost'],
    ['/docs/intro', '/docs/intro'],
    ['not a url', 'not a url'],
    ['', ''],
  ])('reads "%s" as "%s"', (href, host) => {
    expect(hostName(href)).toBe(host);
  });
});

describe('Sources', () => {
  it('counts the sources in the trigger', () => {
    render(<List />);
    expect(screen.getByRole('button', { name: 'Used 2 sources' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('uses the singular for one source and a plain title without a count', () => {
    const { rerender } = render(
      <Sources.Root>
        <Sources.Trigger count={1} />
      </Sources.Root>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName('Used 1 source');
    rerender(
      <Sources.Root>
        <Sources.Trigger />
      </Sources.Root>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName('Sources');
  });

  it('replaces the trigger text with children', () => {
    render(
      <Sources.Root>
        <Sources.Trigger count={3}>3 Quellen</Sources.Trigger>
      </Sources.Root>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName('3 Quellen');
  });

  it('opens into a list of links', async () => {
    const { user } = render(<List />);
    await user.click(screen.getByRole('button'));
    const list = screen.getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(within(list).getAllByRole('link')).toHaveLength(2);
  });

  it('is not a list item when it stands alone', () => {
    render(<List />);
    expect(screen.queryByRole('listitem')).toBeNull();
  });

  it('opens each source in a new tab without the referrer', () => {
    render(<List defaultOpen />);
    for (const link of screen.getAllByRole('link')) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noreferrer');
    }
  });

  it('names the link with the title, the host, and the new tab', () => {
    render(<List defaultOpen />);
    const [first, second] = screen.getAllByRole('link');
    expect(first).toHaveAccessibleName(
      /^Ocean heat in 2024\s?nature\.com\s?\(opens in a new tab\)$/,
    );
    expect(first).toHaveAttribute('href', 'https://www.nature.com/articles/abc');
    expect(second).toHaveAccessibleName(/^en\.wikipedia\.org\s?\(opens in a new tab\)$/);
  });

  it('falls back to the href when it is not a full URL', () => {
    render(
      <Sources.Root defaultOpen>
        <Sources.Content>
          <Sources.Source href="/docs/intro" title="Intro" />
          <Sources.Source href="http://[bad" />
        </Sources.Content>
      </Sources.Root>,
    );
    expect(screen.getByText('/docs/intro')).toBeInTheDocument();
    expect(screen.getAllByRole('link')[1]).toHaveAccessibleName(
      /^http:\/\/\[bad\s?\(opens in a new tab\)$/,
    );
  });

  it('replaces the host line with children', () => {
    render(
      <Sources.Root defaultOpen>
        <Sources.Content>
          <Sources.Source href="https://nature.com" title="Ocean heat">
            Nature, 2024
          </Sources.Source>
        </Sources.Content>
      </Sources.Root>,
    );
    expect(screen.getByRole('link')).toHaveAccessibleName(/^Ocean heat\s?Nature, 2024\s?\(/);
    expect(screen.queryByText('nature.com')).toBeNull();
  });

  it('translates the new tab text with `labels`', () => {
    render(
      <Sources.Root defaultOpen>
        <Sources.Content>
          <Sources.Source href="https://nature.com" labels={{ newTab: '(neuer Tab)' }} />
        </Sources.Content>
      </Sources.Root>,
    );
    expect(screen.getByRole('link')).toHaveAccessibleName(/^nature\.com\s?\(neuer Tab\)$/);
  });

  it('renders an icon slot hidden from assistive technology', () => {
    render(
      <Sources.Root defaultOpen>
        <Sources.Trigger icon={<svg data-testid="trigger-icon" />} />
        <Sources.Content>
          <Sources.Source href="https://nature.com" icon={<img data-testid="favicon" alt="" />} />
        </Sources.Content>
      </Sources.Root>,
    );
    expect(screen.getByTestId('trigger-icon').closest('[aria-hidden]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(screen.getByTestId('favicon').closest('[aria-hidden]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('forwards props to the link', () => {
    render(
      <Sources.Root defaultOpen>
        <Sources.Content>
          <Sources.Source href="https://nature.com" data-testid="link" rel="noreferrer nofollow" />
        </Sources.Content>
      </Sources.Root>,
    );
    expect(screen.getByTestId('link')).toHaveAttribute('rel', 'noreferrer nofollow');
  });

  it('underlines the title when the link is hovered', async () => {
    const rules = await stylexRules(require.resolve('./sources.styles.ts'));
    render(<List defaultOpen />);
    const title = screen.getByText('Ocean heat in 2024');
    expect(rulesFor(title, rules)).toMatch(/:hover[^{]*\{text-decoration-line:underline/);
  });

  it('opens with the keyboard and reaches each link with Tab', async () => {
    const { user } = render(<List />);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    await user.tab();
    expect(screen.getAllByRole('link')[0]).toHaveFocus();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<List defaultOpen />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('applies sx to every part', () => {
    const { container } = render(
      <Sources.Root sx={testSx.custom} defaultOpen data-testid="root">
        <Sources.Trigger sx={testSx.custom} count={1} />
        <Sources.Content sx={testSx.custom} data-testid="content">
          <Sources.Source sx={testSx.custom} href="https://nature.com" />
        </Sources.Content>
      </Sources.Root>,
    );
    const custom = atomicClass(testSx.custom);
    expect(screen.getByTestId('root')).toHaveClass(custom);
    expect(screen.getByRole('button')).toHaveClass(custom);
    expect(screen.getByTestId('content')).toHaveClass(custom);
    expect(screen.getByRole('link')).toHaveClass(custom);
    expect(container.querySelectorAll(`.${custom}`)).toHaveLength(4);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-source' } as unknown as Record<string, never>;
    render(
      <Sources.Root defaultOpen>
        <Sources.Content>
          <Sources.Source href="https://nature.com" {...cast} />
        </Sources.Content>
      </Sources.Root>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveClass('my-source');
    expect(link.className).toContain('trace__styles.row');
  });
});
