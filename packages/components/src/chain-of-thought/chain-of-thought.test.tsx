import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen, within } from '../test-utils';
import { ChainOfThought } from './chain-of-thought';

const testSx = stylex.create({ custom: { color: 'red' } });

function Research(props: { defaultOpen?: boolean }) {
  return (
    <ChainOfThought.Root defaultOpen={props.defaultOpen}>
      <ChainOfThought.Header status="active">Researching the Gulf Stream</ChainOfThought.Header>
      <ChainOfThought.Content>
        <ChainOfThought.Step status="complete" label="Searched the web" description="3 results">
          <ChainOfThought.SearchResults>
            <ChainOfThought.SearchResult href="https://www.nature.com/articles/abc" />
            <ChainOfThought.SearchResult href="https://noaa.gov/gulf">
              NOAA
            </ChainOfThought.SearchResult>
            <ChainOfThought.SearchResult>Offline note</ChainOfThought.SearchResult>
          </ChainOfThought.SearchResults>
        </ChainOfThought.Step>
        <ChainOfThought.Step status="active" label="Reading 2 sources" />
        <ChainOfThought.Step status="pending" label="Write the answer" />
      </ChainOfThought.Content>
    </ChainOfThought.Root>
  );
}

describe('ChainOfThought', () => {
  it('renders the header as a trigger with the status before the summary', () => {
    render(<Research />);
    const header = screen.getByRole('button', {
      name: /^Running,\s?Researching the Gulf Stream$/,
    });
    expect(header).toHaveAttribute('aria-expanded', 'false');
    expect(header).toHaveAttribute('data-status', 'running');
  });

  it('shows a default summary', () => {
    render(
      <ChainOfThought.Root>
        <ChainOfThought.Header />
      </ChainOfThought.Root>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName('Chain of thought');
  });

  it('opens into a list of steps', async () => {
    const { user } = render(<Research />);
    await user.click(screen.getByRole('button'));
    const list = screen.getByRole('list');
    const steps = within(list).getAllByRole('listitem');
    expect(steps).toHaveLength(3);
  });

  it('maps each step status to a trace status', () => {
    render(<Research defaultOpen />);
    const steps = screen.getAllByRole('listitem');
    expect(steps.map((step) => step.dataset.status)).toEqual(['done', 'running', 'pending']);
    expect(steps[0]).toHaveTextContent(/^Done,\s?Searched the web3 results/);
    expect(steps[1]).toHaveTextContent(/^Running,\s?Reading 2 sources$/);
    expect(steps[2]).toHaveTextContent(/^Pending,\s?Write the answer$/);
  });

  it('translates the status text with `labels`', () => {
    render(
      <ChainOfThought.Root defaultOpen>
        <ChainOfThought.Header status="complete" labels={{ complete: 'Fertig' }}>
          Recherche
        </ChainOfThought.Header>
        <ChainOfThought.Content>
          <ChainOfThought.Step status="active" labels={{ active: 'Läuft' }} label="Suche" />
        </ChainOfThought.Content>
      </ChainOfThought.Root>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName(/^Fertig,\s?Recherche$/);
    expect(screen.getByRole('listitem')).toHaveTextContent(/^Läuft,\s?Suche$/);
  });

  it('announces no status for a neutral step', () => {
    render(
      <ChainOfThought.Root defaultOpen>
        <ChainOfThought.Content>
          <ChainOfThought.Step label="Noted the question" />
        </ChainOfThought.Content>
      </ChainOfThought.Root>,
    );
    const step = screen.getByRole('listitem');
    expect(step).toHaveTextContent(/^Noted the question$/);
    expect(step).not.toHaveAttribute('data-status');
  });

  it('renders a custom icon for the header and a step', () => {
    render(
      <ChainOfThought.Root defaultOpen>
        <ChainOfThought.Header icon={<svg data-testid="header-icon" />} />
        <ChainOfThought.Content>
          <ChainOfThought.Step label="Searched" icon={<svg data-testid="step-icon" />} />
        </ChainOfThought.Content>
      </ChainOfThought.Root>,
    );
    for (const id of ['header-icon', 'step-icon']) {
      const icon = screen.getByTestId(id);
      expect(icon.parentElement).toHaveAttribute('aria-hidden', 'true');
      expect(icon.parentElement?.querySelectorAll('path')).toHaveLength(0);
    }
  });

  it('puts the children of a step in the trace body', () => {
    render(<Research defaultOpen />);
    const body = screen.getByText('Offline note').closest('[class*="trace__styles.body"]');
    expect(body).not.toBeNull();
    expect(screen.getAllByRole('listitem')[0]).toContainElement(body as HTMLElement);
  });

  it('adds no body to a step without children', () => {
    const { container } = render(<Research defaultOpen />);
    expect(container.querySelectorAll('[class*="trace__styles.body"]')).toHaveLength(1);
  });

  it('is not a list item when it stands alone', () => {
    render(<Research />);
    expect(screen.queryByRole('listitem')).toBeNull();
  });

  it('supports controlled `open` with `onOpenChange`', async () => {
    const onOpenChange = vi.fn();
    const { user } = render(
      <ChainOfThought.Root open={false} onOpenChange={onOpenChange}>
        <ChainOfThought.Header />
        <ChainOfThought.Content>
          <ChainOfThought.Step label="Searched" />
        </ChainOfThought.Content>
      </ChainOfThought.Root>,
    );
    await user.click(screen.getByRole('button'));
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens with Enter and Space', async () => {
    const { user } = render(<Research />);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(' ');
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Research defaultOpen />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('ChainOfThought search results', () => {
  it('shows the host name of a result without children', () => {
    render(<Research defaultOpen />);
    expect(
      screen.getByRole('link', { name: /^nature\.com\s?\(opens in a new tab\)$/ }),
    ).toHaveAttribute('href', 'https://www.nature.com/articles/abc');
  });

  it('makes a result with `href` a link that opens in a new tab', () => {
    render(<Research defaultOpen />);
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noreferrer');
    }
    expect(links[1]).toHaveAccessibleName(/^NOAA\s?\(opens in a new tab\)$/);
  });

  it('renders a result without `href` as a plain badge', () => {
    render(<Research defaultOpen />);
    const badge = screen.getByText('Offline note').parentElement!;
    expect(badge.tagName).toBe('SPAN');
    expect(badge.className).toContain('badge__styles.base');
    expect(badge.closest('a')).toBeNull();
  });

  it('wraps a Badge in each link', () => {
    render(<Research defaultOpen />);
    const link = screen.getAllByRole('link')[0];
    expect(link.firstElementChild?.className).toContain('badge__styles.base');
  });

  it('does not throw on a bad URL', () => {
    render(
      <ChainOfThought.SearchResults>
        <ChainOfThought.SearchResult href="http://[bad" />
      </ChainOfThought.SearchResults>,
    );
    expect(screen.getByText('http://[bad')).toBeInTheDocument();
  });

  it('applies sx to every part', () => {
    const { container } = render(
      <ChainOfThought.Root sx={testSx.custom} defaultOpen data-testid="root">
        <ChainOfThought.Header sx={testSx.custom} />
        <ChainOfThought.Content sx={testSx.custom} data-testid="content">
          <ChainOfThought.Step sx={testSx.custom} label="Step" data-testid="step">
            <ChainOfThought.SearchResults sx={testSx.custom} data-testid="results">
              <ChainOfThought.SearchResult sx={testSx.custom} href="https://a.com" />
              <ChainOfThought.SearchResult sx={testSx.custom}>Note</ChainOfThought.SearchResult>
            </ChainOfThought.SearchResults>
          </ChainOfThought.Step>
        </ChainOfThought.Content>
      </ChainOfThought.Root>,
    );
    const custom = atomicClass(testSx.custom);
    for (const id of ['root', 'content', 'step', 'results']) {
      expect(screen.getByTestId(id)).toHaveClass(custom);
    }
    expect(screen.getByRole('button')).toHaveClass(custom);
    expect(screen.getByRole('link')).toHaveClass(custom);
    expect(screen.getByText('Note').parentElement).toHaveClass(custom);
    expect(container.querySelectorAll(`.${custom}`)).toHaveLength(7);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-result' } as unknown as Record<string, never>;
    render(
      <ChainOfThought.SearchResults {...cast} data-testid="results">
        <ChainOfThought.SearchResult href="https://a.com" {...cast} />
      </ChainOfThought.SearchResults>,
    );
    expect(screen.getByTestId('results')).toHaveClass('my-result');
    expect(screen.getByTestId('results').className).toContain('chain-of-thought__styles.results');
    expect(screen.getByRole('link')).toHaveClass('my-result');
  });
});
