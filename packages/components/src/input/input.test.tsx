import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { Input } from './input';

describe('Input', () => {
  it('renders without crashing', () => {
    render(<Input aria-label="Test input" />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(
      <label>
        Email
        <Input type="email" />
      </label>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders size variants', () => {
    const { rerender } = render(<Input aria-label="input" size="sm" />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    rerender(<Input aria-label="input" size="md" />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    rerender(<Input aria-label="input" size="lg" />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('renders with prefix adornment', () => {
    render(<Input aria-label="search" prefix={<span>@</span>} />);
    expect(screen.getByText('@')).toBeInTheDocument();
  });

  it('renders with suffix adornment', () => {
    render(<Input aria-label="search" suffix={<span>.com</span>} />);
    expect(screen.getByText('.com')).toBeInTheDocument();
  });

  it('forwards ref to input element', () => {
    let inputRef: HTMLInputElement | null = null;
    render(
      <Input
        aria-label="ref test"
        ref={(el) => {
          inputRef = el;
        }}
      />,
    );
    expect(inputRef).toBeInstanceOf(HTMLInputElement);
  });

  it('passes disabled state', () => {
    render(<Input aria-label="disabled" disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('accepts keyboard input', async () => {
    const { user } = render(<Input aria-label="type test" />);
    const input = screen.getByRole('textbox');
    await user.type(input, 'hello');
    expect(input).toHaveValue('hello');
  });
});
