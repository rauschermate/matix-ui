import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { Breadcrumb } from './breadcrumb';

function BasicBreadcrumb() {
  return (
    <Breadcrumb>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="/">Home</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Link href="/docs">Docs</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb>
  );
}

describe('Breadcrumb', () => {
  it('renders a breadcrumb nav landmark', () => {
    render(<BasicBreadcrumb />);
    expect(screen.getByRole('navigation', { name: 'breadcrumb' })).toBeInTheDocument();
  });

  it('renders links and current page', () => {
    render(<BasicBreadcrumb />);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByText('Breadcrumb')).toBeInTheDocument();
  });

  it('marks the current page with aria-current', () => {
    render(<BasicBreadcrumb />);
    expect(screen.getByText('Breadcrumb')).toHaveAttribute('aria-current', 'page');
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<BasicBreadcrumb />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('forwards props to the asChild child and composes click handlers', () => {
    const childClick = vi.fn();
    const linkClick = vi.fn();
    render(
      <Breadcrumb.Link asChild aria-label="Go home" onClick={linkClick}>
        <a href="/" onClick={childClick}>
          Home
        </a>
      </Breadcrumb.Link>,
    );
    const link = screen.getByRole('link', { name: 'Go home' });
    fireEvent.click(link);
    expect(childClick).toHaveBeenCalledTimes(1);
    expect(linkClick).toHaveBeenCalledTimes(1);
  });
});
