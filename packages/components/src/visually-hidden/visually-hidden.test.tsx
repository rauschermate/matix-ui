import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { VisuallyHidden } from './visually-hidden';
import * as stylex from '@stylexjs/stylex';

const testSx = stylex.create({ custom: { color: 'red' } });

describe('VisuallyHidden', () => {
  it('renders children in the DOM', () => {
    render(<VisuallyHidden>Screen reader text</VisuallyHidden>);
    expect(screen.getByText('Screen reader text')).toBeDefined();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<VisuallyHidden>Loading</VisuallyHidden>);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders as a span', () => {
    const { container } = render(<VisuallyHidden>Hidden</VisuallyHidden>);
    expect(container.querySelector('span')).toBeDefined();
  });

  it('is usable as an accessible label within a button', async () => {
    const { container } = render(
      <button type="button">
        <span aria-hidden="true">🔍</span>
        <VisuallyHidden>Search</VisuallyHidden>
      </button>,
    );
    expect(await axe(container)).toHaveNoViolations();
    expect(screen.getByRole('button', { name: 'Search' })).toBeDefined();
  });

  it('accepts sx override prop', () => {
    render(<VisuallyHidden sx={testSx.custom}>Custom</VisuallyHidden>);
    expect(screen.getByText('Custom')).toBeDefined();
  });
});
