import { describe, expect, it } from 'vitest';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, fireEvent, render, runAxe, screen, waitFor, within } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { InlineCitation } from './inline-citation';

const testSx = stylex.create({ custom: { color: 'red' } });

const SOURCES = [
  'https://www.noaa.gov/gulf-stream',
  'https://en.wikipedia.org/wiki/Gulf_Stream',
  'https://example.com/ocean',
];

function Citation(props: { sources?: string[]; label?: string; quote?: boolean }) {
  const sources = props.sources ?? SOURCES;
  return (
    <p>
      The current moves warm water north.{' '}
      <InlineCitation.Root data-testid="root">
        <InlineCitation.Text>It carries more water than all rivers together.</InlineCitation.Text>
        <InlineCitation.Trigger sources={sources} delay={0} closeDelay={0}>
          {props.label}
        </InlineCitation.Trigger>
        <InlineCitation.Card data-testid="card">
          {sources.map((href, index) => (
            <InlineCitation.Source key={href} href={href} title={`Source ${index + 1}`}>
              A short summary.
            </InlineCitation.Source>
          ))}
          {props.quote && <InlineCitation.Quote>Warm water flows north.</InlineCitation.Quote>}
        </InlineCitation.Card>
      </InlineCitation.Root>{' '}
      The next sentence.
      <a href="#after">After</a>
    </p>
  );
}

describe('InlineCitation', () => {
  it('labels the trigger with the first host and a count of the rest', () => {
    render(<Citation />);
    expect(screen.getByRole('button', { name: 'noaa.gov +2' })).toBeInTheDocument();
  });

  it('shows only the host for one source', () => {
    render(<Citation sources={['https://www.nature.com/articles/abc']} />);
    expect(screen.getByRole('button', { name: 'nature.com' })).toBeInTheDocument();
  });

  it('uses the children as a custom label', () => {
    render(<Citation label="1" />);
    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
  });

  it('shows a bad URL as it is and does not throw', () => {
    render(<Citation sources={['not a url', 'https://example.com']} />);
    expect(screen.getByRole('button', { name: 'not a url +1' })).toBeInTheDocument();
  });

  it('keeps the root, the text, and the trigger inline', () => {
    render(<Citation />);
    const root = screen.getByTestId('root');
    expect(root.tagName).toBe('SPAN');
    expect(root.closest('p')).not.toBeNull();
    expect(within(root).getByText(/more water/).tagName).toBe('SPAN');
  });

  it('opens the card on hover', async () => {
    const { user } = render(<Citation />);
    await user.hover(screen.getByRole('button'));
    expect(await screen.findByTestId('card')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAttribute('data-popup-open');
  });

  it('opens the card on keyboard focus and moves Tab into its links', async () => {
    const { user } = render(<Citation />);
    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await screen.findByTestId('card');
    await user.tab();
    expect(screen.getByRole('link', { name: /Source 1/ })).toHaveFocus();
    expect(screen.getByTestId('card')).toBeInTheDocument();
  });

  it('moves Tab from the last link to the element after the trigger', async () => {
    const { user } = render(<Citation />);
    await user.tab();
    await screen.findByTestId('card');
    await user.tab();
    await user.tab();
    await user.tab();
    expect(screen.getByRole('link', { name: /Source 3/ })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: 'After' })).toHaveFocus();
    await waitFor(() => expect(screen.queryByTestId('card')).toBeNull());
  });

  it('moves Shift+Tab from the first link back to the trigger', async () => {
    const { user } = render(<Citation />);
    await user.tab();
    await screen.findByTestId('card');
    await user.tab();
    expect(screen.getByRole('link', { name: /Source 1/ })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button')).toHaveFocus();
    expect(screen.getByTestId('card')).toBeInTheDocument();
  });

  it('opens the card on a tap', async () => {
    render(<Citation />);
    const trigger = screen.getByRole('button');
    fireEvent.pointerDown(trigger, { pointerType: 'touch' });
    fireEvent.click(trigger);
    expect(await screen.findByTestId('card')).toBeInTheDocument();
  });

  it('links each source to a new tab without a referrer', () => {
    render(
      <InlineCitation.Source href="https://www.noaa.gov/gulf-stream" title="The Gulf Stream">
        A strong ocean current.
      </InlineCitation.Source>,
    );
    const link = screen.getByRole('link', {
      name: /^The Gulf Stream\s?noaa\.gov\s?A strong ocean current\.\s?\(opens in a new tab\)$/,
    });
    expect(link).toHaveAttribute('href', 'https://www.noaa.gov/gulf-stream');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer');
  });

  it('uses the host as the title when there is none', () => {
    render(<InlineCitation.Source href="https://www.noaa.gov/gulf" />);
    expect(screen.getByRole('link')).toHaveAccessibleName(/^noaa\.gov\s?\(opens in a new tab\)$/);
  });

  it('translates the new-tab text', () => {
    render(<InlineCitation.Source href="https://noaa.gov" labels={{ newTab: '(neuer Tab)' }} />);
    expect(screen.getByRole('link', { name: /^noaa\.gov\s?\(neuer Tab\)$/ })).toBeInTheDocument();
  });

  it('renders the quote as a blockquote', () => {
    render(
      <InlineCitation.Quote cite="https://noaa.gov">Warm water flows north.</InlineCitation.Quote>,
    );
    const quote = screen.getByText('Warm water flows north.');
    expect(quote.tagName).toBe('BLOCKQUOTE');
    expect(quote).toHaveAttribute('cite', 'https://noaa.gov');
  });

  it('highlights the text while the trigger is hovered or the card is open', async () => {
    const rules = await stylexRules(require.resolve('./inline-citation.styles.ts'));
    render(<Citation />);
    const css = rulesFor(screen.getByText(/more water/), rules);
    expect(css).toMatch(/:has\(~ [^)]*:is\(:hover, ?\[data-popup-open\]\)\)/);
    expect(screen.getByRole('button').className).toContain('x-default-marker');
  });

  it('keeps the pill smaller than the line, so the line height does not change', async () => {
    const rules = await stylexRules(require.resolve('./inline-citation.styles.ts'));
    render(<Citation />);
    const css = rulesFor(screen.getByRole('button'), rules);
    expect(css).toContain('font-size:.75em');
    expect(css).toContain('vertical-align:baseline');
  });

  it('applies sx and forwards props on each part', async () => {
    const { user } = render(
      <InlineCitation.Root sx={testSx.custom} data-testid="root">
        <InlineCitation.Text sx={testSx.custom}>Text</InlineCitation.Text>
        <InlineCitation.Trigger sources={SOURCES} delay={0} sx={testSx.custom} />
        <InlineCitation.Card sx={testSx.custom} data-testid="card">
          <InlineCitation.Source href="https://noaa.gov" sx={testSx.custom} />
          <InlineCitation.Quote sx={testSx.custom}>Quote</InlineCitation.Quote>
        </InlineCitation.Card>
      </InlineCitation.Root>,
    );
    const custom = atomicClass(testSx.custom);
    expect(screen.getByTestId('root')).toHaveClass(custom);
    expect(screen.getByText('Text')).toHaveClass(custom);
    expect(screen.getByRole('button')).toHaveClass(custom);
    await user.hover(screen.getByRole('button'));
    expect(await screen.findByTestId('card')).toHaveClass(custom);
    expect(screen.getByRole('link')).toHaveClass(custom);
    expect(screen.getByText('Quote')).toHaveClass(custom);
  });

  it('has no accessibility violations when open', async () => {
    const { user, container } = render(<Citation quote />);
    await user.hover(screen.getByRole('button'));
    await screen.findByTestId('card');
    await waitFor(() => expect(screen.getAllByRole('link')).toHaveLength(4));
    expect(await runAxe(container)).toHaveNoViolations();
    expect(await runAxe(screen.getByTestId('card'))).toHaveNoViolations();
  });
});
