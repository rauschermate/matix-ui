import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { atomicClass } from '../test-utils';
import { Progress } from './progress';
import { styles } from './progress.styles';

describe('Progress', () => {
  it('renders without crashing', () => {
    render(<Progress aria-label="Loading" value={50} />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<Progress aria-label="Loading" value={75} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders with label', () => {
    render(<Progress label="Upload progress" value={40} />);
    expect(screen.getByText('Upload progress')).toBeInTheDocument();
  });

  it('renders with value label', () => {
    render(<Progress aria-label="Loading" value={60} showValue />);
    expect(screen.getByText('60%')).toBeInTheDocument();
  });

  it('renders indeterminate state', () => {
    render(<Progress aria-label="Loading" />);
    const bar = screen.getByRole('progressbar');
    expect(bar).not.toHaveAttribute('aria-valuenow');
  });

  it('renders size variants', () => {
    const { rerender } = render(<Progress aria-label="Loading" value={50} size="sm" />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    rerender(<Progress aria-label="Loading" value={50} size="lg" />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('forwards ref', () => {
    let ref: HTMLDivElement | null = null;
    render(
      <Progress
        aria-label="ref"
        value={50}
        ref={(el) => {
          ref = el;
        }}
      />,
    );
    expect(ref).toBeInstanceOf(HTMLDivElement);
  });

  it('sets correct aria-valuenow', () => {
    render(<Progress aria-label="Loading" value={42} max={100} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
  });

  it('computes the displayed percentage from min', () => {
    render(<Progress aria-label="Loading" min={50} max={150} value={100} showValue />);
    expect(screen.getByText('50%')).toBeInTheDocument();
  });

  it('announces the same percentage it shows', () => {
    render(<Progress aria-label="Upload" min={50} max={150} value={100} showValue />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '50%');
  });

  it('colors the bar with variant', () => {
    const { container } = render(<Progress aria-label="Context" value={85} variant="warning" />);
    const indicator = container.querySelector('[role="progressbar"] > div > div')!;
    expect(indicator).toHaveClass(atomicClass(styles.warning));
    expect(indicator).not.toHaveClass(atomicClass(styles.destructive));
  });

  it('lets aria-valuetext replace the percentage', () => {
    render(<Progress aria-label="Context" value={100} aria-valuetext="104%" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '104%');
  });
});
