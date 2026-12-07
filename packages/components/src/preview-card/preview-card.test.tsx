import { describe, expect, it } from 'vitest';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, fireEvent, render, runAxe, screen, waitFor } from '../test-utils';
import { stylexRules } from '../test-stylex';
import { Button } from '../button/button';
import { PreviewCard } from './preview-card';
import { styles } from './preview-card.styles';

const testSx = stylex.create({ custom: { color: 'red' } });

function Card(props: { href?: string; delay?: number; arrow?: boolean; render?: boolean }) {
  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger
        href={props.href}
        delay={props.delay ?? 0}
        closeDelay={0}
        render={props.render ? <Button variant="outline" /> : undefined}
      >
        Gulf Stream
      </PreviewCard.Trigger>
      <PreviewCard.Portal>
        <PreviewCard.Positioner>
          <PreviewCard.Popup arrow={props.arrow} data-testid="popup">
            A warm ocean current in the Atlantic.
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}

const card = () => screen.queryByText('A warm ocean current in the Atlantic.');

describe('PreviewCard', () => {
  it('renders the trigger as a link', () => {
    render(<Card href="https://en.wikipedia.org/wiki/Gulf_Stream" />);
    expect(screen.getByRole('link', { name: 'Gulf Stream' })).toHaveAttribute(
      'href',
      'https://en.wikipedia.org/wiki/Gulf_Stream',
    );
    expect(card()).toBeNull();
  });

  it('opens on hover and closes when the pointer leaves', async () => {
    const { user } = render(<Card href="#gulf" />);
    await user.hover(screen.getByRole('link'));
    await waitFor(() => expect(card()).not.toBeNull());
    await user.unhover(screen.getByRole('link'));
    await waitFor(() => expect(card()).toBeNull());
  });

  it('waits for the delay before it opens', async () => {
    const { user } = render(<Card href="#gulf" delay={300} />);
    await user.hover(screen.getByRole('link'));
    expect(card()).toBeNull();
    await waitFor(() => expect(card()).not.toBeNull());
  });

  it('opens on keyboard focus and closes on Escape', async () => {
    const { user } = render(<Card href="#gulf" />);
    await user.tab();
    expect(screen.getByRole('link')).toHaveFocus();
    await waitFor(() => expect(card()).not.toBeNull());
    await user.keyboard('{Escape}');
    await waitFor(() => expect(card()).toBeNull());
  });

  it('moves Tab into a card with a link, then on to the element after the trigger', async () => {
    const { user } = render(
      <>
        <PreviewCard.Root>
          <PreviewCard.Trigger href="#gulf" delay={0}>
            Gulf Stream
          </PreviewCard.Trigger>
          <PreviewCard.Portal>
            <PreviewCard.Positioner>
              <PreviewCard.Popup>
                <a href="#more">Read more</a>
              </PreviewCard.Popup>
            </PreviewCard.Positioner>
          </PreviewCard.Portal>
        </PreviewCard.Root>
        <button type="button">Next</button>
      </>,
    );
    await user.tab();
    await screen.findByRole('link', { name: 'Read more' });
    await user.tab();
    expect(screen.getByRole('link', { name: 'Read more' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });

  it('opens and closes on a tap when the trigger has no href', async () => {
    render(<Card render />);
    const trigger = screen.getByRole('button', { name: 'Gulf Stream' });
    fireEvent.pointerDown(trigger, { pointerType: 'touch' });
    fireEvent.click(trigger);
    await waitFor(() => expect(card()).not.toBeNull());
    fireEvent.pointerDown(trigger, { pointerType: 'touch' });
    fireEvent.click(trigger);
    await waitFor(() => expect(card()).toBeNull());
  });

  it('keeps a mouse click from closing an open card', async () => {
    const { user } = render(<Card render />);
    const trigger = screen.getByRole('button', { name: 'Gulf Stream' });
    await user.click(trigger);
    await waitFor(() => expect(card()).not.toBeNull());
    await user.click(trigger);
    expect(card()).not.toBeNull();
  });

  it('leaves the click of a link trigger to the link', () => {
    render(<Card href="#gulf" />);
    fireEvent.pointerDown(screen.getByRole('link'), { pointerType: 'touch' });
    fireEvent.click(screen.getByRole('link'));
    expect(card()).toBeNull();
  });

  it('styles a plain trigger and leaves a render element to style itself', () => {
    const { unmount } = render(<Card href="#gulf" />);
    expect(screen.getByRole('link')).toHaveClass(
      atomicClass(styles.trigger).split(' ')[0] as string,
    );
    unmount();
    render(
      <>
        <Button variant="outline">Reference</Button>
        <Card render />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Gulf Stream' }).className).toBe(
      screen.getByRole('button', { name: 'Reference' }).className,
    );
  });

  it('applies sx to the trigger and the popup', async () => {
    const { user } = render(
      <PreviewCard.Root>
        <PreviewCard.Trigger href="#gulf" delay={0} sx={testSx.custom}>
          Gulf Stream
        </PreviewCard.Trigger>
        <PreviewCard.Portal>
          <PreviewCard.Positioner>
            <PreviewCard.Popup sx={testSx.custom}>Card</PreviewCard.Popup>
          </PreviewCard.Positioner>
        </PreviewCard.Portal>
      </PreviewCard.Root>,
    );
    expect(screen.getByRole('link')).toHaveClass(atomicClass(testSx.custom));
    await user.hover(screen.getByRole('link'));
    expect(await screen.findByText('Card')).toHaveClass(atomicClass(testSx.custom));
  });

  it('draws an arrow tip when arrow is set', async () => {
    const { user } = render(<Card href="#gulf" arrow />);
    await user.hover(screen.getByRole('link'));
    const popup = await screen.findByTestId('popup');
    expect(popup.querySelector('[aria-hidden="true"] span')).not.toBeNull();
  });

  it('scales from the trigger and skips motion on a keyboard open', async () => {
    const rules = await stylexRules(require.resolve('./preview-card.styles.ts'));
    const { overlayAnimations } = await import('./preview-card.styles');
    const css = (stylex.props(overlayAnimations.popup).className ?? '')
      .split(' ')
      .map((name) => rules.get(name) ?? '')
      .join('\n');
    expect(css).toContain('transform-origin:var(--transform-origin)');
    expect(css).toMatch(/\[data-instant\][^{]*\{transition-duration:0s/);
    expect(css).toContain('prefers-reduced-motion');
  });

  it('has no accessibility violations when open', async () => {
    const { user, container } = render(<Card href="#gulf" />);
    await user.hover(screen.getByRole('link'));
    await waitFor(() => expect(card()).not.toBeNull());
    expect(await runAxe(container)).toHaveNoViolations();
    expect(await runAxe(screen.getByTestId('popup'))).toHaveNoViolations();
  });
});
