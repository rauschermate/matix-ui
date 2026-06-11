import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { Kbd } from './kbd';

describe('Kbd', () => {
  it('renders without crashing', () => {
    render(<Kbd>⌘</Kbd>);
    expect(screen.getByText('⌘')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(
      <span>
        Press <Kbd>Escape</Kbd> to close
      </span>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders a single key', () => {
    render(<Kbd>Enter</Kbd>);
    expect(screen.getByText('Enter')).toBeInTheDocument();
  });

  it('renders a key group chord', () => {
    render(<Kbd.Group keys={['⌘', 'K']} />);
    expect(screen.getByText('⌘')).toBeInTheDocument();
    expect(screen.getByText('K')).toBeInTheDocument();
  });

  it('renders custom separator', () => {
    render(<Kbd.Group keys={['Ctrl', 'Shift', 'P']} separator="+" />);
    expect(screen.getByText('Ctrl')).toBeInTheDocument();
    expect(screen.getByText('Shift')).toBeInTheDocument();
    expect(screen.getByText('P')).toBeInTheDocument();
  });

  it('renders as kbd element', () => {
    const { container } = render(<Kbd>Tab</Kbd>);
    expect(container.querySelector('kbd')).toBeInTheDocument();
  });
});
