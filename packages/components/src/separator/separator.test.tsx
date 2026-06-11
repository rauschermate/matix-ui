import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Separator } from './separator';
import * as stylex from '@stylexjs/stylex';

const testSx = stylex.create({ custom: { opacity: 0.5 } });

describe('Separator', () => {
  it('renders without crashing', () => {
    const { container } = render(<Separator />);
    expect(container.querySelector('hr')).toBeDefined();
  });

  it('has no accessibility violations (decorative)', async () => {
    const { container } = render(<Separator decorative />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations (non-decorative, horizontal)', async () => {
    const { container } = render(<Separator decorative={false} orientation="horizontal" />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations (non-decorative, vertical)', async () => {
    const { container } = render(
      <div style={{ height: '100px', display: 'flex' }}>
        <Separator decorative={false} orientation="vertical" />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders with role="none" when decorative', () => {
    render(<Separator decorative />);
    const separator = screen.getByRole('none', { hidden: true });
    expect(separator).toBeDefined();
  });

  it('renders with role="separator" when not decorative', () => {
    render(<Separator decorative={false} />);
    expect(screen.getByRole('separator')).toBeDefined();
  });

  it('sets aria-orientation for non-decorative vertical', () => {
    render(<Separator decorative={false} orientation="vertical" />);
    expect(screen.getByRole('separator').getAttribute('aria-orientation')).toBe('vertical');
  });

  it('accepts sx override prop', () => {
    const { container } = render(<Separator sx={testSx.custom} />);
    expect(container.querySelector('hr')).toBeDefined();
  });
});
