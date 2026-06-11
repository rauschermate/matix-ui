import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { Textarea } from './textarea';

describe('Textarea', () => {
  it('renders without crashing', () => {
    render(<Textarea aria-label="Test textarea" />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(
      <label>
        Notes
        <Textarea />
      </label>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders autoResize variant', () => {
    render(<Textarea aria-label="auto" autoResize />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('renders invalid state', () => {
    render(<Textarea aria-label="invalid" invalid />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('forwards ref', () => {
    let ref: HTMLTextAreaElement | null = null;
    render(
      <Textarea
        aria-label="ref"
        ref={(el) => {
          ref = el;
        }}
      />,
    );
    expect(ref).toBeInstanceOf(HTMLTextAreaElement);
  });

  it('renders disabled state', () => {
    render(<Textarea aria-label="disabled" disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('accepts keyboard input', async () => {
    const { user } = render(<Textarea aria-label="type" />);
    const ta = screen.getByRole('textbox');
    await user.type(ta, 'hello world');
    expect(ta).toHaveValue('hello world');
  });
});
