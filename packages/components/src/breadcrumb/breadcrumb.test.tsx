import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import * as stylex from '@stylexjs/stylex';
import { Breadcrumb } from './breadcrumb';
import { styles } from './breadcrumb.styles';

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

  it('makes the default chevron a block, so it stays centred under any separator display', () => {
    const { container } = render(<BasicBreadcrumb />);
    const icon = container.querySelector('li[role="presentation"] svg');
    expect(icon?.getAttribute('class')).toBe(stylex.props(styles.separatorIcon).className);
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

  it('renders the render element with the link styles and children', () => {
    const renderClick = vi.fn();
    const linkClick = vi.fn();
    render(
      <Breadcrumb.Link
        render={<a href="/docs" data-router="next" onClick={renderClick} />}
        onClick={linkClick}
      >
        Docs
      </Breadcrumb.Link>,
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('href', '/docs');
    expect(link).toHaveAttribute('data-router', 'next');
    expect(link.className).toBe(stylex.props(styles.link).className);
    fireEvent.click(link);
    expect(renderClick).toHaveBeenCalledTimes(1);
    expect(linkClick).toHaveBeenCalledTimes(1);
  });

  it('passes the link props to a render function', () => {
    render(
      <Breadcrumb.Link href="/guides" render={(props) => <a {...props} data-fn="yes" />}>
        Guides
      </Breadcrumb.Link>,
    );
    const link = screen.getByRole('link', { name: 'Guides' });
    expect(link).toHaveAttribute('href', '/guides');
    expect(link).toHaveAttribute('data-fn', 'yes');
    expect(link.className).toBe(stylex.props(styles.link).className);
  });
});
