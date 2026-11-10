import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { RadioGroup, RadioItem } from './radio-group';
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

// WCAG 1.4.11 needs 3:1 for the boundary of an unchecked control. `border`
// and `bgMuted` sit near 1.3:1 on the page; `borderStrong` meets it.
const boundary = stylex.create({ ref: { borderColor: colors.borderStrong } });
const boundaryClass = String(stylex.props(boundary.ref).className).split(' ').pop();

const options = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
];

describe('RadioGroup', () => {
  it('renders without crashing', () => {
    render(<RadioGroup aria-label="Fruit" options={options} />);
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<RadioGroup aria-label="Fruit" options={options} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders with default value', () => {
    render(<RadioGroup aria-label="Fruit" options={options} defaultValue="banana" />);
    const radios = screen.getAllByRole('radio');
    expect(radios[1]).toBeChecked();
  });

  it('renders horizontal orientation', () => {
    render(<RadioGroup aria-label="Fruit" options={options} orientation="horizontal" />);
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('renders with children (RadioItem)', () => {
    render(
      <RadioGroup aria-label="Fruit">
        <RadioItem value="apple" label="Apple" />
        <RadioItem value="banana" label="Banana" />
      </RadioGroup>,
    );
    expect(screen.getAllByRole('radio')).toHaveLength(2);
  });

  it('calls onValueChange when selection changes', async () => {
    const onValueChange = vi.fn();
    const { user } = render(
      <RadioGroup aria-label="Fruit" options={options} onValueChange={onValueChange} />,
    );
    await user.click(screen.getAllByRole('radio')[2]);
    expect(onValueChange.mock.lastCall?.[0]).toBe('cherry');
  });

  it('supports keyboard navigation', async () => {
    const { user } = render(
      <RadioGroup aria-label="Fruit" options={options} defaultValue="apple" />,
    );
    const radios = screen.getAllByRole('radio');
    radios[0].focus();
    await user.keyboard('{ArrowDown}');
    expect(radios[1]).toBeChecked();
  });
  it('draws the unchecked ring with the 3:1 control boundary token', () => {
    render(<RadioGroup aria-label="Fruit" options={options} />);
    expect(screen.getAllByRole('radio')[0].className).toContain(boundaryClass);
  });
});
