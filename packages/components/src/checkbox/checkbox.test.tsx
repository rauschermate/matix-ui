import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { Checkbox } from './checkbox';
import { Input } from '../input';
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';

// The unchecked boundary falls back to the expression the Input border reads, so
// one theme hook moves both. StyleX hashes a class from the property and the
// value, so a shared class name is what proves the two agree.
const boundary = stylex.create({
  field: { borderColor: `var(${hooks.fieldBorderColor}, ${String(colors.border)})` },
  check: {
    borderColor: `var(${hooks.checkBorderColor}, var(${hooks.fieldBorderColor}, ${String(colors.border)}))`,
  },
});
const lastClass = (style: stylex.StyleXStyles) =>
  String(stylex.props(style).className).split(' ').pop();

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

  it('draws the unchecked box with the check hook over the field edge', () => {
    render(<Checkbox label="Option" />);
    expect(screen.getByRole('checkbox').className).toContain(lastClass(boundary.check));
  });

  it('falls back to the expression of the Input border', () => {
    render(<Input aria-label="Field" />);
    expect(screen.getByRole('textbox').className).toContain(lastClass(boundary.field));
  });
});
