import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { renderToStaticMarkup } from 'react-dom/server';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen, waitFor } from '../test-utils';
import { Checkpoint } from './checkpoint';

const testSx = stylex.create({ custom: { color: 'red' } });

function Restore(props: { onClick?: () => void; tooltip?: string }) {
  return (
    <Checkpoint.Root>
      <Checkpoint.Icon />
      <Checkpoint.Trigger onClick={props.onClick} tooltip={props.tooltip} />
      <Checkpoint.Label>2 min ago</Checkpoint.Label>
    </Checkpoint.Root>
  );
}

describe('Checkpoint', () => {
  it('is a group named "Checkpoint" with a restore button', () => {
    render(<Restore />);
    const group = screen.getByRole('group', { name: 'Checkpoint' });
    expect(group).toContainElement(screen.getByRole('button', { name: 'Restore checkpoint' }));
    expect(group).toHaveTextContent('2 min ago');
  });

  it('takes a custom name and button text', () => {
    render(
      <Checkpoint.Root aria-label="Before the refactor">
        <Checkpoint.Trigger>Go back</Checkpoint.Trigger>
      </Checkpoint.Root>,
    );
    expect(screen.getByRole('group', { name: 'Before the refactor' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go back' })).toBeInTheDocument();
  });

  it('draws a decorative line that is not a separator', () => {
    const { container } = render(<Restore />);
    expect(screen.queryByRole('separator')).toBeNull();
    expect(container.querySelector('hr')).toHaveAttribute('role', 'none');
  });

  it('hides the icon from assistive technology and takes a custom icon', () => {
    render(
      <Checkpoint.Root>
        <Checkpoint.Icon>
          <svg data-testid="custom" />
        </Checkpoint.Icon>
      </Checkpoint.Root>,
    );
    expect(screen.getByTestId('custom').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('calls onClick from a click and from the keyboard', async () => {
    const onClick = vi.fn();
    const { user } = render(<Restore onClick={onClick} />);
    await user.click(screen.getByRole('button'));
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('shows the tooltip on hover and on keyboard focus', async () => {
    const { user } = render(<Restore tooltip="Restores the files to 14:02" />);
    expect(screen.queryByText('Restores the files to 14:02')).toBeNull();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Restore checkpoint' })).toHaveFocus();
    await waitFor(() =>
      expect(screen.getByText('Restores the files to 14:02')).toBeInTheDocument(),
    );
  });

  it('keeps the click with a tooltip', async () => {
    const onClick = vi.fn();
    const { user } = render(<Restore onClick={onClick} tooltip="Hint" />);
    await user.click(screen.getByRole('button', { name: 'Restore checkpoint' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders on the server without a tooltip', () => {
    const html = renderToStaticMarkup(<Restore />);
    expect(html).toContain('role="group"');
    expect(html).toContain('Restore checkpoint');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Restore tooltip="Hint" />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('applies sx to every part', () => {
    render(
      <Checkpoint.Root sx={testSx.custom}>
        <Checkpoint.Icon sx={testSx.custom} data-testid="icon" />
        <Checkpoint.Trigger sx={testSx.custom} />
        <Checkpoint.Label sx={testSx.custom}>now</Checkpoint.Label>
      </Checkpoint.Root>,
    );
    const custom = atomicClass(testSx.custom);
    expect(screen.getByRole('group')).toHaveClass(custom);
    expect(screen.getByTestId('icon')).toHaveClass(custom);
    expect(screen.getByRole('button')).toHaveClass(custom);
    expect(screen.getByText('now')).toHaveClass(custom);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-checkpoint' } as unknown as Record<string, never>;
    render(<Checkpoint.Root {...cast} />);
    const group = screen.getByRole('group');
    expect(group).toHaveClass('my-checkpoint');
    expect(group.className).toContain('checkpoint__styles.root');
  });
});
