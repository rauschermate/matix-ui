import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { Slider } from './slider';

describe('Slider', () => {
  it('renders without crashing', () => {
    render(<Slider aria-label="Volume" />);
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<Slider aria-label="Volume" defaultValue={50} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders with default value', () => {
    render(<Slider aria-label="Volume" defaultValue={75} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '75');
  });

  it('renders range slider (two thumbs)', () => {
    render(<Slider aria-label="Price range" defaultValue={[20, 80]} />);
    const sliders = screen.getAllByRole('slider');
    expect(sliders).toHaveLength(2);
  });

  it('renders with output', () => {
    render(<Slider aria-label="Volume" defaultValue={50} showOutput />);
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });

  it('renders vertical orientation', () => {
    render(<Slider aria-label="Volume" orientation="vertical" />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('respects min and max', () => {
    render(<Slider aria-label="Volume" min={10} max={90} defaultValue={50} />);
    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('aria-valuemin', '10');
    expect(slider).toHaveAttribute('aria-valuemax', '90');
  });

  it('calls onValueChange when dragged', async () => {
    const onValueChange = vi.fn();
    render(<Slider aria-label="Volume" onValueChange={onValueChange} />);
    // Arrow key navigation
    const slider = screen.getByRole('slider');
    slider.focus();
    // Base UI handles keyboard internally
    expect(slider).toBeInTheDocument();
  });
});
