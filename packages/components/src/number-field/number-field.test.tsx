import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { NumberField } from './number-field';

describe('NumberField', () => {
  it('renders without crashing', () => {
    render(<NumberField aria-label="Quantity" />);
    expect(screen.getByRole('spinbutton')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<NumberField aria-label="Quantity" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders with default value', () => {
    render(<NumberField aria-label="Quantity" defaultValue={5} />);
    expect(screen.getByRole('spinbutton')).toHaveValue('5');
  });

  it('increments value on button click', async () => {
    const { user } = render(<NumberField aria-label="Quantity" defaultValue={5} />);
    await user.click(screen.getByLabelText('Increase value'));
    expect(screen.getByRole('spinbutton')).toHaveValue('6');
  });

  it('decrements value on button click', async () => {
    const { user } = render(<NumberField aria-label="Quantity" defaultValue={5} />);
    await user.click(screen.getByLabelText('Decrease value'));
    expect(screen.getByRole('spinbutton')).toHaveValue('4');
  });

  it('respects min and max', async () => {
    const { user } = render(
      <NumberField aria-label="Quantity" defaultValue={10} min={0} max={10} />
    );
    await user.click(screen.getByLabelText('Increase value'));
    expect(screen.getByRole('spinbutton')).toHaveValue('10');
  });

  it('calls onValueChange', async () => {
    const onValueChange = vi.fn();
    const { user } = render(
      <NumberField aria-label="Quantity" defaultValue={1} onValueChange={onValueChange} />
    );
    await user.click(screen.getByLabelText('Increase value'));
    expect(onValueChange).toHaveBeenCalledWith(2);
  });

  it('supports keyboard navigation', async () => {
    const { user } = render(<NumberField aria-label="Quantity" defaultValue={5} />);
    const input = screen.getByRole('spinbutton');
    input.focus();
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveValue('6');
  });

  it('forwards ref', () => {
    let ref: HTMLDivElement | null = null;
    render(<NumberField aria-label="ref" ref={(el) => { ref = el; }} />);
    expect(ref).toBeInstanceOf(HTMLDivElement);
  });
});
