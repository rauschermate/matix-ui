import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen } from '../test-utils';
import { Field } from '../field';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { Input } from './input';
import { lineHeight } from '@matixui/tokens/typography.stylex';
import { rulesFor, stylexRules } from '../test-stylex';

const probe = stylex.create({
  noInlinePadding: { paddingInline: 0 },
  noBorder: { borderWidth: 0 },
  absolute: { position: 'absolute' },
  tall: { height: 48 },
});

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

  it('puts a long prefix in the flow, so the text starts after it', () => {
    render(<Input aria-label="workspace" prefix="northwind.app/" suffix=".com" />);
    const input = screen.getByRole('textbox');
    const prefix = screen.getByText('northwind.app/');
    const suffix = screen.getByText('.com');
    expect(prefix.nextElementSibling).toBe(input);
    expect(input.nextElementSibling).toBe(suffix);
    expect(prefix).not.toHaveClass(atomicClass(probe.absolute));
    expect(suffix).not.toHaveClass(atomicClass(probe.absolute));
    // The wrapper draws the box, so the input has no own border or inline padding.
    expect(input).toHaveClass(atomicClass(probe.noInlinePadding));
    expect(input).toHaveClass(atomicClass(probe.noBorder));
  });

  it('keeps its own box when it has no adornment', () => {
    render(<Input aria-label="plain" />);
    const input = screen.getByRole('textbox');
    expect(input).not.toHaveClass(atomicClass(probe.noInlinePadding));
    expect(input).not.toHaveClass(atomicClass(probe.noBorder));
  });

  it('marks an adorned input invalid inside an invalid Field', () => {
    render(
      <Field label="Workspace" error="Required">
        <Input prefix="northwind.app/" />
      </Field>,
    );
    expect(screen.getByRole('textbox', { name: 'Workspace' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });

  it('has a height that does not depend on the font', async () => {
    const rules = await stylexRules(require.resolve('./input.styles.ts'));
    const height =
      /height:calc\(var\(--\w+\) \* var\(--\w+\) \+ 2 \* var\(--\w+\) \+ 2 \* var\(--mtx-field-border-width, ?1px\)\)/;
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { unmount } = render(<Input size={size} aria-label={size} />);
      const css = rulesFor(screen.getByRole('textbox'), rules);
      expect(css).toContain(`line-height:${String(lineHeight.none)}`);
      expect(css).toMatch(height);
      unmount();
    }
  });

  it('puts the height on the wrapper when the input has an adornment', async () => {
    const rules = await stylexRules(require.resolve('./input.styles.ts'));
    render(<Input prefix="$" aria-label="Price" />);
    const input = screen.getByRole('textbox');
    expect(rulesFor(input.parentElement!, rules)).toMatch(/height:calc\(/);
    expect(rulesFor(input, rules)).toMatch(/\{height:auto\}/);
  });

  it('applies root sx to the bordered wrapper when there is an adornment', () => {
    render(<Input aria-label="Site" prefix="https://" sx={probe.tall} />);
    const input = screen.getByRole('textbox');
    expect(input.parentElement).toHaveClass(atomicClass(probe.tall));
    expect(input).not.toHaveClass(atomicClass(probe.tall));
  });

  it('applies root sx to the input when there is no adornment', () => {
    render(<Input aria-label="Site" sx={probe.tall} />);
    expect(screen.getByRole('textbox')).toHaveClass(atomicClass(probe.tall));
  });

  it('caps a long adornment, so the input keeps room to type', async () => {
    const rules = await stylexRules(require.resolve('./input.styles.ts'));
    render(<Input aria-label="Workspace" prefix="a-very-long-workspace-prefix.example.com/" />);
    const css = rulesFor(screen.getByText(/a-very-long/), rules);
    expect(css).toContain('max-width:40%');
    expect(css).toContain('overflow:hidden');
  });

  it('leaves the layout to sx without an adornment, and keeps focus when a suffix appears', async () => {
    const { rerender } = render(<Input aria-label="Search" />);
    const input = screen.getByRole('textbox');
    const rules = await stylexRules(require.resolve('./input.styles.ts'));
    expect(rulesFor(input.parentElement!, rules)).toContain('display:contents');
    input.focus();
    rerender(<Input aria-label="Search" suffix="x" />);
    expect(screen.getByRole('textbox')).toHaveFocus();
  });
});
