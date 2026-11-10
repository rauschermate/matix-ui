import { render, screen } from '@testing-library/react';
import { resetClass } from '../test-utils';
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

  it('resets the browser margins on Card.Title and Card.Description', () => {
    render(
      <Card>
        <Card.Header>
          <Card.Title>Title</Card.Title>
          <Card.Description>Description</Card.Description>
        </Card.Header>
      </Card>,
    );
    expect(screen.getByText('Title')).toHaveClass(resetClass.margin);
    expect(screen.getByText('Description')).toHaveClass(resetClass.margin);
  });

  it('renders Card.Title as an h3 by default', () => {
    render(<Card.Title>Default level</Card.Title>);
    expect(screen.getByRole('heading', { level: 3, name: 'Default level' })).toBeInTheDocument();
  });

  it('renders Card.Title as the element given in `as`', () => {
    const { rerender } = render(<Card.Title as="h2">Section</Card.Title>);
    expect(screen.getByRole('heading', { level: 2, name: 'Section' })).toBeInTheDocument();
    rerender(<Card.Title as="div">Plain</Card.Title>);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.getByText('Plain').tagName).toBe('DIV');
  });

  it('renders Card.Action inside the header', () => {
    render(
      <Card>
        <Card.Header data-testid="header">
          <Card.Title>Title</Card.Title>
          <Card.Action>
            <button type="button">Edit</button>
          </Card.Action>
        </Card.Header>
      </Card>,
    );
    const header = screen.getByTestId('header');
    expect(header).toContainElement(screen.getByRole('button', { name: 'Edit' }));
  });

  it('drops the header and footer dividers when `divider` is false', () => {
    const { rerender } = render(
      <Card>
        <Card.Header data-testid="header">Header</Card.Header>
        <Card.Footer data-testid="footer">Footer</Card.Footer>
      </Card>,
    );
    const withDivider = {
      header: screen.getByTestId('header').className,
      footer: screen.getByTestId('footer').className,
    };
    rerender(
      <Card>
        <Card.Header data-testid="header" divider={false}>
          Header
        </Card.Header>
        <Card.Footer data-testid="footer" divider={false}>
          Footer
        </Card.Footer>
      </Card>,
    );
    expect(screen.getByTestId('header').className).not.toBe(withDivider.header);
    expect(screen.getByTestId('footer').className).not.toBe(withDivider.footer);
  });
});
