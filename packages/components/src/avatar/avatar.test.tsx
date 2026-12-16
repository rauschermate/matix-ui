import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Avatar } from './avatar';
import { atomicClass } from '../test-utils';
import * as stylex from '@stylexjs/stylex';

const testSx = stylex.create({
  custom: { opacity: 0.8 },
  mutedFallback: { backgroundColor: 'gray', color: 'black' },
  square: { borderRadius: '6px' },
});

describe('Avatar', () => {
  it('renders without crashing with fallback only', () => {
    render(<Avatar fallback="AB" alt="Alice Brown" />);
    expect(screen.getByRole('img', { name: 'Alice Brown' })).toBeDefined();
  });

  it('renders with an image src', () => {
    const { container } = render(<Avatar src="https://example.com/photo.jpg" alt="User photo" />);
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
    const { container } = render(<Avatar src="https://example.com/photo.jpg" alt="User photo" />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders all sizes', () => {
    const sizes = ['2xs', 'xs', 'sm', 'md', 'lg'] as const;
    for (const size of sizes) {
      const { unmount } = render(<Avatar size={size} fallback="AB" alt={`Avatar ${size}`} />);
      expect(screen.getByRole('img', { name: `Avatar ${size}` })).toBeDefined();
      unmount();
    }
  });

  it('gives each dense size its own box', () => {
    const classOf = (size: '2xs' | 'xs' | 'sm') => {
      const { container, unmount } = render(<Avatar size={size} fallback="AB" />);
      const className = container.firstElementChild?.getAttribute('class') ?? '';
      unmount();
      return className;
    };
    const [twoXs, xs, sm] = [classOf('2xs'), classOf('xs'), classOf('sm')];
    expect(new Set([twoXs, xs, sm]).size).toBe(3);
  });

  it('hides fallback from assistive tech via aria-hidden', () => {
    const { container } = render(<Avatar fallback="AB" alt="Alice" />);
    const fallbackSpan = container.querySelector('[aria-hidden="true"]');
    expect(fallbackSpan).toBeDefined();
    expect(fallbackSpan?.textContent).toBe('AB');
  });

  it('is decorative without alt, so no unnamed img role remains', () => {
    const { container } = render(<Avatar fallback="AB" />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true');
  });

  it('accepts sx override prop', () => {
    render(<Avatar fallback="AB" alt="Test" sx={testSx.custom} />);
    expect(screen.getByRole('img', { name: 'Test' })).toBeDefined();
  });

  it('applies fallbackSx to the fallback layer', () => {
    render(<Avatar fallback="AB" alt="Alice Brown" fallbackSx={testSx.mutedFallback} />);
    const fallback = screen.getByText('AB');
    expect(fallback).toHaveClass(atomicClass(testSx.mutedFallback));
  });

  it('reshapes the fallback through sx on the root', () => {
    render(<Avatar fallback="AB" alt="Alice Brown" sx={testSx.square} />);
    expect(screen.getByRole('img', { name: 'Alice Brown' })).toHaveClass(
      atomicClass(testSx.square),
    );
  });
});
