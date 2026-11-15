import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { Checkbox } from './checkbox';

describe('Checkbox', () => {
  it('renders without crashing', () => {
    render(<Checkbox label="Accept terms" />);
    expect(screen.getByRole('checkbox')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<Checkbox label="Accept terms" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders in unchecked state by default', () => {
    render(<Checkbox label="Option" />);
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('renders in checked state', () => {
    render(<Checkbox label="Option" defaultChecked />);
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('renders in indeterminate state', () => {
    render(<Checkbox label="Option" indeterminate />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
  });

  it('calls onCheckedChange when toggled', async () => {
    const onCheckedChange = vi.fn();
    const { user } = render(<Checkbox label="Toggle" onCheckedChange={onCheckedChange} />);
    await user.click(screen.getByRole('checkbox'));
    expect(onCheckedChange.mock.lastCall?.[0]).toBe(true);
  });

  it('does not fire when disabled', async () => {
    const onCheckedChange = vi.fn();
    const { user } = render(
      <Checkbox label="Disabled" disabled onCheckedChange={onCheckedChange} />,
    );
    await user.click(screen.getByRole('checkbox'));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('applies the disabled visual to the wrapping label', () => {
    const { container: enabled } = render(<Checkbox label="Option" />);
    const { container: disabled } = render(<Checkbox label="Option" disabled />);
    const enabledLabel = enabled.querySelector('label');
    const disabledLabel = disabled.querySelector('label');
    expect(disabledLabel?.className).not.toBe(enabledLabel?.className);
  });

  it('can be toggled via keyboard Space', async () => {
    const { user } = render(<Checkbox label="Keyboard" />);
    const checkbox = screen.getByRole('checkbox');
    checkbox.focus();
    await user.keyboard(' ');
    expect(checkbox).toBeChecked();
  });

  it('forwards ref', () => {
    let ref: HTMLElement | null = null;
    render(
      <Checkbox
        label="ref"
        ref={(el) => {
          ref = el;
        }}
      />,
    );
    expect(ref).toBeInstanceOf(HTMLElement);
  });
});
