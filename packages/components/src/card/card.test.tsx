import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { Card } from './card';

describe('Card', () => {
  it('renders without crashing', () => {
    render(<Card>Content</Card>);
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(
      <Card>
        <Card.Header>
          <Card.Title>My Card</Card.Title>
          <Card.Description>Card description.</Card.Description>
        </Card.Header>
        <Card.Body>Body content</Card.Body>
        <Card.Footer>Footer</Card.Footer>
      </Card>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders default variant', () => {
    render(<Card>Default card</Card>);
    expect(screen.getByText('Default card')).toBeInTheDocument();
  });

  it('renders elevated variant', () => {
    render(<Card variant="elevated">Elevated</Card>);
    expect(screen.getByText('Elevated')).toBeInTheDocument();
  });

  it('renders ghost variant', () => {
    render(<Card variant="ghost">Ghost</Card>);
    expect(screen.getByText('Ghost')).toBeInTheDocument();
  });

  it('renders Card.Header', () => {
    render(
      <Card>
        <Card.Header>Header content</Card.Header>
      </Card>,
    );
    expect(screen.getByText('Header content')).toBeInTheDocument();
  });

  it('renders Card.Title', () => {
    render(
      <Card>
        <Card.Header>
          <Card.Title>The Title</Card.Title>
        </Card.Header>
      </Card>,
    );
    expect(screen.getByRole('heading', { name: 'The Title' })).toBeInTheDocument();
  });

  it('renders Card.Body and Card.Footer', () => {
    render(
      <Card>
        <Card.Body>Body</Card.Body>
        <Card.Footer>Footer</Card.Footer>
      </Card>,
    );
    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });
});
