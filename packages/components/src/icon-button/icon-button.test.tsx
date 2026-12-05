import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { IconButton } from './icon-button';
import { styles } from './icon-button.styles';
import * as stylex from '@stylexjs/stylex';
import { animationStyles } from '@matixui/core/animation/styles';

const variants = ['solid', 'outline', 'ghost', 'soft'] as const;

const Icon = () => (
  <svg aria-hidden="true" width="16" height="16">
    <circle cx="8" cy="8" r="6" />
  </svg>
);

describe('IconButton', () => {
  it('renders a button with its accessible name', () => {
    render(
      <IconButton aria-label="Settings">
        <Icon />
      </IconButton>,
    );
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
  });

  it('fires onClick', async () => {
    const onClick = vi.fn();
    const { user } = render(
      <IconButton aria-label="Settings" onClick={onClick}>
        <Icon />
      </IconButton>,
    );
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not fire when disabled', async () => {
    const onClick = vi.fn();
    const { user } = render(
      <IconButton aria-label="Settings" disabled onClick={onClick}>
        <Icon />
      </IconButton>,
    );
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('forwards ref', () => {
    let ref: HTMLButtonElement | null = null;
    render(
      <IconButton
        aria-label="ref"
        ref={(el) => {
          ref = el;
        }}
      >
        <Icon />
      </IconButton>,
    );
    expect(ref).toBeInstanceOf(HTMLButtonElement);
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(
      <IconButton aria-label="Settings">
        <Icon />
      </IconButton>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each(variants)('preserves the %s resting classes alongside focus styles', (variant) => {
    render(
      <IconButton aria-label={`${variant} settings`} variant={variant}>
        <Icon />
      </IconButton>,
    );
    const button = screen.getByRole('button', { name: `${variant} settings` });
    const restingClasses =
      stylex
        .props(styles.base, styles[variant], styles.md, animationStyles.transition)
        .className?.split(/\s+/) ?? [];

    for (const className of restingClasses) {
      expect(button.classList).toContain(className);
    }
  });

  it('keeps the link role when it renders a link', () => {
    render(
      <IconButton aria-label="Home" render={<a href="/" />}>
        <Icon />
      </IconButton>,
    );
    const link = screen.getByRole('link', { name: 'Home' });
    expect(link.hasAttribute('role')).toBe(false);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('draws a count that assistive tech skips', async () => {
    const { container } = render(
      <IconButton aria-label="Notifications, 3 unread" count={3}>
        <Icon />
      </IconButton>,
    );
    const button = screen.getByRole('button', { name: 'Notifications, 3 unread' });
    const dot = button.querySelector('[aria-hidden="true"]:not(svg)');
    expect(dot?.textContent).toBe('3');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('caps the count at 99+', () => {
    render(
      <IconButton aria-label="Notifications" count={150}>
        <Icon />
      </IconButton>,
    );
    expect(screen.getByRole('button').textContent).toBe('99+');
  });

  it('draws no count for zero', () => {
    render(
      <IconButton aria-label="Notifications" count={0}>
        <Icon />
      </IconButton>,
    );
    expect(screen.getByRole('button').textContent).toBe('');
  });
});
