import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import { Toggle } from './toggle';

describe('Toggle', () => {
  it('renders without crashing', () => {
    render(<Toggle aria-label="Bold">B</Toggle>);
    expect(screen.getByRole('button', { name: 'Bold' })).toBeDefined();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Toggle aria-label="Bold">B</Toggle>);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders all sizes', () => {
    const sizes = ['sm', 'md', 'lg'] as const;
    for (const size of sizes) {
      const { unmount } = render(
        <Toggle size={size} aria-label={`Toggle ${size}`}>
          T
        </Toggle>,
      );
      expect(screen.getByRole('button', { name: `Toggle ${size}` })).toBeDefined();
      unmount();
    }
  });

  it('toggles pressed state on click', async () => {
    const user = userEvent.setup();
    render(<Toggle aria-label="Bold">B</Toggle>);
    const btn = screen.getByRole('button', { name: 'Bold' });
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    await user.click(btn);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    await user.click(btn);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
  });

  it('can be controlled', async () => {
    const user = userEvent.setup();
    let pressedValue = false;
    const onPressedChange = (val: boolean) => {
      pressedValue = val;
    };
    render(
      <Toggle aria-label="Italic" pressed={false} onPressedChange={onPressedChange}>
        I
      </Toggle>,
    );
    await user.click(screen.getByRole('button', { name: 'Italic' }));
    expect(pressedValue).toBe(true);
  });

  it('can be triggered with keyboard Space', async () => {
    const user = userEvent.setup();
    render(<Toggle aria-label="Underline">U</Toggle>);
    const btn = screen.getByRole('button', { name: 'Underline' });
    btn.focus();
    await user.keyboard(' ');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
  });

  it('forwards ref', () => {
    let ref: HTMLButtonElement | null = null;
    render(
      <Toggle
        ref={(el) => {
          ref = el;
        }}
        aria-label="Toggle"
      >
        T
      </Toggle>,
    );
    expect(ref).not.toBeNull();
  });
});
