import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { Switch } from './switch';

describe('Switch description', () => {
  it('names the switch by its label and describes it by its description', async () => {
    const { container } = render(
      <Switch label="Email alerts" description="Get an email for each new order." />,
    );
    const control = screen.getByRole('switch', { name: 'Email alerts' });
    expect(control).toHaveAccessibleDescription('Get an email for each new order.');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps a caller aria-describedby next to the description', () => {
    render(
      <>
        <p id="extra">Applies to all workspaces.</p>
        <Switch label="Digest" description="Once a day." aria-describedby="extra" />
      </>,
    );
    expect(screen.getByRole('switch')).toHaveAccessibleDescription(
      'Once a day. Applies to all workspaces.',
    );
  });

  it('sets no aria-describedby without a description', () => {
    render(<Switch label="Plain" />);
    expect(screen.getByRole('switch')).not.toHaveAttribute('aria-describedby');
  });
});

describe('Switch', () => {
  it('renders without crashing', () => {
    render(<Switch label="Enable notifications" />);
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<Switch label="Enable notifications" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders unchecked by default', () => {
    render(<Switch label="Toggle" />);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
  });

  it('renders checked by default', () => {
    render(<Switch label="Toggle" defaultChecked />);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it('calls onCheckedChange when toggled', async () => {
    const onCheckedChange = vi.fn();
    const { user } = render(<Switch label="Toggle" onCheckedChange={onCheckedChange} />);
    await user.click(screen.getByRole('switch'));
    expect(onCheckedChange.mock.lastCall?.[0]).toBe(true);
  });

  it('does not fire when disabled', async () => {
    const onCheckedChange = vi.fn();
    const { user } = render(<Switch label="Disabled" disabled onCheckedChange={onCheckedChange} />);
    await user.click(screen.getByRole('switch'));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('can be toggled via keyboard Space', async () => {
    const { user } = render(<Switch label="Keyboard" />);
    const sw = screen.getByRole('switch');
    sw.focus();
    await user.keyboard(' ');
    expect(sw).toHaveAttribute('aria-checked', 'true');
  });

  it('forwards ref', () => {
    let ref: HTMLElement | null = null;
    render(
      <Switch
        label="ref"
        ref={(el) => {
          ref = el;
        }}
      />,
    );
    expect(ref).toBeInstanceOf(HTMLElement);
  });
});
