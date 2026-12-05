import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { NumberField } from './number-field';
import { lineHeight } from '@matixui/tokens/typography.stylex';
import { rulesFor, stylexRules } from '../test-stylex';

describe('NumberField', () => {
  it('renders without crashing', () => {
    render(<NumberField aria-label="Quantity" />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<NumberField aria-label="Quantity" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders with default value', () => {
    render(<NumberField aria-label="Quantity" defaultValue={5} />);
    expect(screen.getByRole('textbox')).toHaveValue('5');
  });

  it('increments value on button click', async () => {
    const { user } = render(<NumberField aria-label="Quantity" defaultValue={5} />);
    await user.click(screen.getByLabelText('Increase value'));
    expect(screen.getByRole('textbox')).toHaveValue('6');
  });

  it('decrements value on button click', async () => {
    const { user } = render(<NumberField aria-label="Quantity" defaultValue={5} />);
    await user.click(screen.getByLabelText('Decrease value'));
    expect(screen.getByRole('textbox')).toHaveValue('4');
  });

  it('respects min and max', async () => {
    const { user } = render(
      <NumberField aria-label="Quantity" defaultValue={10} min={0} max={10} />,
    );
    await user.click(screen.getByLabelText('Increase value'));
    expect(screen.getByRole('textbox')).toHaveValue('10');
  });

  it('calls onValueChange', async () => {
    const onValueChange = vi.fn();
    const { user } = render(
      <NumberField aria-label="Quantity" defaultValue={1} onValueChange={onValueChange} />,
    );
    await user.click(screen.getByLabelText('Increase value'));
    expect(onValueChange.mock.lastCall?.[0]).toBe(2);
  });

  it('supports keyboard navigation', async () => {
    const { user } = render(<NumberField aria-label="Quantity" defaultValue={5} />);
    const input = screen.getByRole('textbox');
    input.focus();
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveValue('6');
  });

  it('forwards ref', () => {
    let ref: HTMLDivElement | null = null;
    render(
      <NumberField
        aria-label="ref"
        ref={(el) => {
          ref = el;
        }}
      />,
    );
    expect(ref).toBeInstanceOf(HTMLDivElement);
  });
});

describe('NumberField height', () => {
  it('has the md Input height in any font', async () => {
    const rules = await stylexRules(require.resolve('./number-field.styles.ts'));
    render(<NumberField aria-label="Quantity" />);
    const input = screen.getByRole('textbox');
    expect(rulesFor(input, rules)).toContain(`line-height:${String(lineHeight.none)}`);
    expect(rulesFor(input.parentElement!, rules)).toMatch(
      /height:calc\(var\(--\w+\) \* var\(--\w+\) \+ 2 \* var\(--\w+\) \+ 2px\)/,
    );
  });
});
