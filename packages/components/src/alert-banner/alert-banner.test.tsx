import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { AlertBanner } from './alert-banner';

describe('AlertBanner', () => {
  it('renders without crashing', () => {
    render(<AlertBanner title="Heads up!" />);
    expect(screen.getByText('Heads up!')).toBeInTheDocument();
  });

  it('passes axe accessibility audit — info', async () => {
    const { container } = render(
      <AlertBanner variant="info" title="Info" description="Some info." />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe accessibility audit — error', async () => {
    const { container } = render(
      <AlertBanner variant="error" title="Error" description="Something went wrong." />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders info variant', () => {
    render(<AlertBanner variant="info" title="Information" />);
    expect(screen.getByText('Information')).toBeInTheDocument();
  });

  it('renders warning variant', () => {
    render(<AlertBanner variant="warning" title="Warning" />);
    expect(screen.getByText('Warning')).toBeInTheDocument();
  });

  it('renders error variant', () => {
    render(<AlertBanner variant="error" title="Error occurred" />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('renders success variant', () => {
    render(<AlertBanner variant="success" title="Done!" />);
    expect(screen.getByText('Done!')).toBeInTheDocument();
  });

  it('renders description', () => {
    render(
      <AlertBanner title="Notice" description="This is a description." />
    );
    expect(screen.getByText('This is a description.')).toBeInTheDocument();
  });

  it('renders children', () => {
    render(
      <AlertBanner title="Notice">
        <a href="#">Learn more</a>
      </AlertBanner>
    );
    expect(screen.getByText('Learn more')).toBeInTheDocument();
  });

  it('uses role=alert for error variant', () => {
    render(<AlertBanner variant="error" title="Error" />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
