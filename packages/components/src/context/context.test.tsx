import { describe, expect, it } from 'vitest';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, fireEvent, render, runAxe, screen, waitFor, within } from '../test-utils';
import { Button } from '../button/button';
import { Context } from './context';
import { styles } from './context.styles';

const testSx = stylex.create({ custom: { color: 'red' } });

function Usage(props: {
  used: number;
  max: number;
  locale?: string;
  currency?: string;
  open?: boolean;
}) {
  return (
    <Context.Root
      usedTokens={props.used}
      maxTokens={props.max}
      locale={props.locale ?? 'en-US'}
      currency={props.currency}
      defaultOpen={props.open}
    >
      <Context.Trigger delay={0} closeDelay={0} />
      <Context.Content data-testid="card">
        <Context.Header />
        <Context.Body>
          <Context.Usage label="Input" tokens={9_800} cost={0.0294} />
          <Context.Usage label="Output" tokens={2_600} cost={0.039} />
          <Context.Usage label="Cache" tokens={1_200_000} />
        </Context.Body>
        <Context.Footer>Total: $0.07</Context.Footer>
      </Context.Content>
    </Context.Root>
  );
}

describe('Context', () => {
  it('names the trigger with the percent and the token counts', () => {
    render(<Usage used={12_400} max={200_000} />);
    expect(screen.getByRole('button')).toHaveAccessibleName(
      /^6%\s?of context used, 12\.4K \/ 200K tokens$/,
    );
  });

  it('shows one decimal below 1%, so a small use does not read as nothing', () => {
    render(<Usage used={800} max={200_000} />);
    expect(screen.getByRole('button')).toHaveTextContent(/^0\.4%/);
  });

  it('shows a use above 100% without a cap, in the destructive color', () => {
    render(<Usage used={208_000} max={200_000} />);
    const trigger = screen.getByRole('button');
    expect(trigger).toHaveTextContent(/^104%/);
    expect(trigger).toHaveClass(atomicClass(styles.over));
    const arc = trigger.querySelectorAll('circle')[1]!;
    expect(arc.getAttribute('stroke-dasharray')).toBe('100 100');
    expect(arc).toHaveClass(atomicClass(styles.destructive));
  });

  it('turns the ring to the warning color from 80%', () => {
    const { unmount } = render(<Usage used={170_000} max={200_000} />);
    const arc = screen.getByRole('button').querySelectorAll('circle')[1]!;
    expect(arc).toHaveClass(atomicClass(styles.warning));
    expect(arc.getAttribute('stroke-dasharray')).toBe('85 100');
    expect(screen.getByRole('button')).not.toHaveClass(atomicClass(styles.over));
    unmount();
    render(<Usage used={150_000} max={200_000} />);
    expect(screen.getByRole('button').querySelectorAll('circle')[1]).not.toHaveClass(
      atomicClass(styles.warning),
    );
  });

  it('shows the token count when the window size is 0', async () => {
    const { user } = render(<Usage used={12_400} max={0} />);
    const trigger = screen.getByRole('button');
    expect(trigger).toHaveAccessibleName(/^12\.4K\s?tokens$/);
    expect(trigger.querySelectorAll('circle')[1]!.getAttribute('stroke-dasharray')).toBe('0 100');
    await user.hover(trigger);
    const card = await screen.findByTestId('card');
    expect(within(card).queryByRole('progressbar')).toBeNull();
    expect(card).toHaveTextContent('12.4K tokens');
  });

  it('treats a negative or invalid count as 0', () => {
    render(<Usage used={Number.NaN} max={-5} />);
    expect(screen.getByRole('button')).toHaveAccessibleName(/^0\s?tokens$/);
  });

  it('opens the card on hover and shows the header, the bar, and the rows', async () => {
    const { user } = render(<Usage used={12_400} max={200_000} />);
    await user.hover(screen.getByRole('button'));
    const card = await screen.findByTestId('card');
    expect(card).toHaveTextContent('12.4K / 200K tokens');
    const bar = within(card).getByRole('progressbar', { name: 'of context used' });
    expect(bar).toHaveAttribute('aria-valuetext', '6%, 12.4K / 200K tokens');
    const terms = within(card).getAllByRole('term');
    expect(terms.map((term) => term.textContent)).toEqual(['Input', 'Output', 'Cache']);
    const values = within(card).getAllByRole('definition');
    expect(values.map((value) => value.textContent)).toEqual([
      '9.8K$0.0294',
      '2.6K$0.0390',
      '1.2M',
    ]);
    expect(card).toHaveTextContent('Total: $0.07');
  });

  it('opens the card on keyboard focus', async () => {
    const { user } = render(<Usage used={12_400} max={200_000} />);
    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    expect(await screen.findByTestId('card')).toBeInTheDocument();
  });

  it('opens the card on a tap, and a second tap closes it', async () => {
    render(<Usage used={12_400} max={200_000} />);
    const trigger = screen.getByRole('button');
    fireEvent.pointerDown(trigger, { pointerType: 'touch' });
    fireEvent.click(trigger);
    expect(await screen.findByTestId('card')).toBeInTheDocument();
    fireEvent.pointerDown(trigger, { pointerType: 'touch' });
    fireEvent.click(trigger);
    await waitFor(() => expect(screen.queryByTestId('card')).toBeNull());
  });

  it('formats the numbers for the locale and the currency', async () => {
    render(<Usage used={12_400} max={200_000} locale="de-DE" currency="EUR" open />);
    expect(screen.getByRole('button')).toHaveTextContent(/^6\s?%/);
    const card = await screen.findByTestId('card');
    expect(card).toHaveTextContent('12.400 / 200.000 tokens');
    expect(within(card).getAllByRole('definition')[0]).toHaveTextContent(/9800\s?0,0294\s?€/);
  });

  it('is a small ghost button', () => {
    const { unmount } = render(
      <Button variant="ghost" size="sm">
        Reference
      </Button>,
    );
    const ghost = screen
      .getByRole('button')
      .className.split(' ')
      .filter((name) => name.startsWith('x'));
    unmount();
    render(<Usage used={1} max={10} />);
    expect(screen.getByRole('button').className.split(' ')).toEqual(
      expect.arrayContaining(ghost.filter((name) => !name.includes('gap'))),
    );
  });

  it('applies sx and forwards props on each part', async () => {
    render(
      <Context.Root usedTokens={1} maxTokens={10} defaultOpen>
        <Context.Trigger sx={testSx.custom} />
        <Context.Content sx={testSx.custom} data-testid="card">
          <Context.Header sx={testSx.custom} data-testid="header" />
          <Context.Body sx={testSx.custom} data-testid="body">
            <Context.Usage sx={testSx.custom} data-testid="usage" label="Input" tokens={1} />
          </Context.Body>
          <Context.Footer sx={testSx.custom} data-testid="footer" />
        </Context.Content>
      </Context.Root>,
    );
    const custom = atomicClass(testSx.custom);
    expect(screen.getByRole('button')).toHaveClass(custom);
    for (const id of ['card', 'header', 'body', 'usage', 'footer']) {
      expect(await screen.findByTestId(id), id).toHaveClass(custom);
    }
  });

  it('has no accessibility violations when open', async () => {
    const { container } = render(<Usage used={170_000} max={200_000} open />);
    expect(await runAxe(container)).toHaveNoViolations();
    expect(await runAxe(await screen.findByTestId('card'))).toHaveNoViolations();
  });
});
