import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Spinner } from './spinner';
import * as stylex from '@stylexjs/stylex';

const testSx = stylex.create({ custom: { opacity: 0.5 } });

describe('Spinner', () => {
  it('renders without crashing', () => {
    render(<Spinner />);
    expect(screen.getByRole('status')).toBeDefined();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Spinner />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders all sizes without accessibility violations', async () => {
    const sizes = ['sm', 'md', 'lg', 'xl'] as const;
    for (const size of sizes) {
      const { container, unmount } = render(<Spinner size={size} />);
      expect(await axe(container)).toHaveNoViolations();
      unmount();
    }
  });

  it('has default accessible label', () => {
    render(<Spinner />);
    expect(screen.getByRole('status').getAttribute('aria-label')).toBe('Loading\u2026');
  });

  it('accepts custom label', () => {
    render(<Spinner label="Please wait" />);
    expect(screen.getByRole('status').getAttribute('aria-label')).toBe('Please wait');
  });

  it('hides SVG from assistive technology', () => {
    const { container } = render(<Spinner />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
  });

  it('accepts sx override prop', () => {
    render(<Spinner sx={testSx.custom} />);
    expect(screen.getByRole('status')).toBeDefined();
  });
});
