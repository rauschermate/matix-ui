import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import { Button } from './button';
import { styles } from './button.styles';
import * as stylex from '@stylexjs/stylex';
import { animationStyles } from '@matixui/core/animation/styles';

const testSx = stylex.create({ custom: { opacity: 0.9 } });
const variants = ['solid', 'outline', 'ghost', 'soft', 'link', 'destructive'] as const;

describe('Button', () => {
  it('renders without crashing', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: 'Click me' })).toBeDefined();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Button>Accessible button</Button>);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders all variants without accessibility violations', async () => {
    for (const variant of variants) {
      const { container } = render(<Button variant={variant}>Button</Button>);
      expect(await axe(container)).toHaveNoViolations();
    }
  });

  it.each(variants)('preserves the %s resting classes alongside focus styles', (variant) => {
    render(<Button variant={variant}>Button</Button>);
    const button = screen.getByRole('button', { name: 'Button' });
    const restingClasses =
      stylex
        .props(styles.base, styles[variant], styles.md, animationStyles.transition)
        .className?.split(/\s+/) ?? [];

    for (const className of restingClasses) {
      expect(button.classList).toContain(className);
    }
  });

  it('renders all sizes', () => {
    const sizes = ['xs', 'sm', 'md', 'lg'] as const;
    for (const size of sizes) {
      const { unmount } = render(<Button size={size}>Button {size}</Button>);
      expect(screen.getByRole('button', { name: `Button ${size}` })).toBeDefined();
      unmount();
    }
  });

  it('is disabled when disabled prop is set', () => {
    render(<Button disabled>Disabled</Button>);
    const btn = screen.getByRole('button', { name: 'Disabled' });
    expect((btn as HTMLButtonElement).disabled).toBe(true);
  });

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup();
    let clicked = false;
    render(
      <Button
        onClick={() => {
          clicked = true;
        }}
      >
        Click me
      </Button>,
    );
    await user.click(screen.getByRole('button', { name: 'Click me' }));
    expect(clicked).toBe(true);
  });

  it('does not call onClick when disabled', async () => {
    const user = userEvent.setup();
    let clicked = false;
    render(
      <Button
        disabled
        onClick={() => {
          clicked = true;
        }}
      >
        Disabled
      </Button>,
    );
    await user.click(screen.getByRole('button', { name: 'Disabled' }));
    expect(clicked).toBe(false);
  });

  it('can be triggered with keyboard Enter', async () => {
    const user = userEvent.setup();
    let clicked = false;
    render(
      <Button
        onClick={() => {
          clicked = true;
        }}
      >
        Press Enter
      </Button>,
    );
    screen.getByRole('button', { name: 'Press Enter' }).focus();
    await user.keyboard('{Enter}');
    expect(clicked).toBe(true);
  });

  it('accepts sx override prop', () => {
    // Just render without error — StyleX handles the merge
    render(<Button sx={testSx.custom}>Styled</Button>);
    expect(screen.getByRole('button', { name: 'Styled' })).toBeDefined();
  });

  it('forwards ref', () => {
    let ref: HTMLButtonElement | null = null;
    render(
      <Button
        ref={(el) => {
          ref = el;
        }}
      >
        Ref button
      </Button>,
    );
    expect(ref).not.toBeNull();
  });

  it('keeps the link role when it renders a link', async () => {
    const { container } = render(
      <Button nativeButton={false} render={<a href="/docs" />}>
        Docs
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link.tagName).toBe('A');
    expect(link.hasAttribute('role')).toBe(false);
    expect(screen.queryByRole('button')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('infers nativeButton={false} from a link render', () => {
    render(<Button render={<a href="/docs" />}>Docs</Button>);
    expect(screen.getByRole('link', { name: 'Docs' }).hasAttribute('role')).toBe(false);
  });

  it('keeps an explicit role on a link render', () => {
    render(
      <Button role="menuitem" render={<a href="/docs" />}>
        Docs
      </Button>,
    );
    expect(screen.getByRole('menuitem', { name: 'Docs' })).toBeDefined();
  });

  it('keeps role="button" on a non-link render', () => {
    render(
      <Button nativeButton={false} render={<span />}>
        Span
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Span' }).tagName).toBe('SPAN');
  });
});
