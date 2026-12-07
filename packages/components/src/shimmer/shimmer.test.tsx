import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { Shimmer } from './shimmer';

const testSx = stylex.create({ custom: { color: 'red' } });

async function rules() {
  return stylexRules(require.resolve('./shimmer.styles.ts'));
}

describe('Shimmer', () => {
  it('renders its text in a span', () => {
    render(<Shimmer>Thinking</Shimmer>);
    expect(screen.getByText('Thinking').tagName).toBe('SPAN');
  });

  it('renders the element that `as` names', () => {
    render(<Shimmer as="p">Thinking</Shimmer>);
    expect(screen.getByText('Thinking').tagName).toBe('P');
  });

  it('keeps the text in the accessibility tree', async () => {
    const { container } = render(
      <p>
        <Shimmer>Searching the web</Shimmer>
      </p>,
    );
    expect(screen.getByText('Searching the web')).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('passes other props through', () => {
    render(
      <Shimmer role="status" aria-live="polite" data-testid="shimmer">
        Thinking
      </Shimmer>,
    );
    const element = screen.getByTestId('shimmer');
    expect(element).toHaveAttribute('role', 'status');
    expect(element).toHaveAttribute('aria-live', 'polite');
  });

  it('sets the duration of one pass', () => {
    render(<Shimmer duration={1200}>Thinking</Shimmer>);
    expect(screen.getByText('Thinking').style.animationDuration).toBe('1200ms');
  });

  it('sets no inline style without a duration', () => {
    render(<Shimmer>Thinking</Shimmer>);
    expect(screen.getByText('Thinking').getAttribute('style')).toBeNull();
  });

  it('plays one pass with `once`', async () => {
    const shimmer = await rules();
    render(<Shimmer once>Thinking</Shimmer>);
    const css = rulesFor(screen.getByText('Thinking'), shimmer);
    expect(css).toContain('animation-iteration-count:1');
    expect(css).not.toContain('animation-iteration-count:infinite');
  });

  it('shows plain text with no motion when the user prefers reduced motion', async () => {
    const shimmer = await rules();
    render(<Shimmer>Thinking</Shimmer>);
    const css = rulesFor(screen.getByText('Thinking'), shimmer);
    expect(css).toMatch(/reduce\)[^{]*\{[^}]*animation-name:none/);
    expect(css).toMatch(/reduce\)[^{]*\{[^}]*background-image:none/);
    expect(css).toMatch(/reduce\)[^{]*\{[^}]*-webkit-text-fill-color:currentColor/);
  });

  it('shows plain text in forced colors', async () => {
    const shimmer = await rules();
    render(<Shimmer>Thinking</Shimmer>);
    const css = rulesFor(screen.getByText('Thinking'), shimmer);
    expect(css).toMatch(/forced-colors: active\)[^{]*\{[^}]*-webkit-text-fill-color:currentColor/);
  });

  it('sweeps the other way in RTL', async () => {
    const shimmer = await rules();
    render(<Shimmer>Thinking</Shimmer>);
    const css = rulesFor(screen.getByText('Thinking'), shimmer);
    expect(css).toMatch(/\[dir="rtl"\][^{]*\{animation-name:/);
  });

  it('applies the sx override', () => {
    render(<Shimmer sx={testSx.custom}>Thinking</Shimmer>);
    expect(screen.getByText('Thinking')).toHaveClass(atomicClass(testSx.custom));
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-shimmer' } as unknown as Record<string, never>;
    render(<Shimmer {...cast}>Thinking</Shimmer>);
    const element = screen.getByText('Thinking');
    expect(element).toHaveClass('my-shimmer');
    expect(element.className).toContain('shimmer__styles.root');
  });
});
