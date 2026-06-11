import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Skeleton } from './skeleton';
import * as stylex from '@stylexjs/stylex';

const testSx = stylex.create({ custom: { opacity: 0.5 } });

describe('Skeleton', () => {
  it('renders without crashing', () => {
    const { container } = render(<Skeleton />);
    expect(container.querySelector('span')).toBeDefined();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Skeleton />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders all variants', async () => {
    const variants = ['text', 'circular', 'rectangular', 'rounded'] as const;
    for (const variant of variants) {
      const { container, unmount } = render(<Skeleton variant={variant} />);
      expect(await axe(container)).toHaveNoViolations();
      unmount();
    }
  });

  it('is hidden from assistive technology via aria-hidden', () => {
    const { container } = render(<Skeleton />);
    const el = container.querySelector('span');
    expect(el?.getAttribute('aria-hidden')).toBe('true');
  });

  it('accepts explicit width and height as strings', () => {
    const { container } = render(<Skeleton width="200px" height="40px" />);
    const el = container.querySelector('span') as HTMLElement;
    expect(el.style.width).toBe('200px');
    expect(el.style.height).toBe('40px');
  });

  it('accepts explicit width and height as numbers', () => {
    const { container } = render(<Skeleton width={200} height={40} />);
    const el = container.querySelector('span') as HTMLElement;
    expect(el.style.width).toBe('200px');
    expect(el.style.height).toBe('40px');
  });

  it('accepts sx override prop', () => {
    const { container } = render(<Skeleton sx={testSx.custom} />);
    expect(container.querySelector('span')).toBeDefined();
  });
});
