import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { IconButton } from './icon-button';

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
});
