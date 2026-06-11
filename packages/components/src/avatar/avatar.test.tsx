import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Avatar } from './avatar';
import * as stylex from '@stylexjs/stylex';

const testSx = stylex.create({ custom: { opacity: 0.8 } });

describe('Avatar', () => {
  it('renders without crashing with fallback only', () => {
    render(<Avatar fallback="AB" alt="Alice Brown" />);
    expect(screen.getByRole('img', { name: 'Alice Brown' })).toBeDefined();
  });

  it('renders with an image src', () => {
    const { container } = render(
      <Avatar src="https://example.com/photo.jpg" alt="User photo" />
    );
    const img = container.querySelector('img');
    expect(img).toBeDefined();
    expect(img?.getAttribute('src')).toBe('https://example.com/photo.jpg');
    expect(img?.getAttribute('alt')).toBe('User photo');
  });

  it('has no accessibility violations (fallback only)', async () => {
    const { container } = render(<Avatar fallback="AB" alt="Alice Brown" />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations (with image)', async () => {
    const { container } = render(
      <Avatar src="https://example.com/photo.jpg" alt="User photo" />
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders all sizes', () => {
    const sizes = ['sm', 'md', 'lg'] as const;
    for (const size of sizes) {
      const { unmount } = render(<Avatar size={size} fallback="AB" alt={`Avatar ${size}`} />);
      expect(screen.getByRole('img', { name: `Avatar ${size}` })).toBeDefined();
      unmount();
    }
  });

  it('hides fallback from assistive tech via aria-hidden', () => {
    const { container } = render(<Avatar fallback="AB" alt="Alice" />);
    const fallbackSpan = container.querySelector('[aria-hidden="true"]');
    expect(fallbackSpan).toBeDefined();
    expect(fallbackSpan?.textContent).toBe('AB');
  });

  it('accepts sx override prop', () => {
    render(<Avatar fallback="AB" alt="Test" sx={testSx.custom} />);
    expect(screen.getByRole('img', { name: 'Test' })).toBeDefined();
  });
});
