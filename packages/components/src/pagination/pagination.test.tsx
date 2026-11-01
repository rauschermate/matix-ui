import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { Pagination } from './pagination';

function BasicPagination() {
  return (
    <Pagination>
      <Pagination.List>
        <Pagination.Item>
          <Pagination.Previous href="#prev" />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#1">1</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#2" active>
            2
          </Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Ellipsis />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Next href="#next" />
        </Pagination.Item>
      </Pagination.List>
    </Pagination>
  );
}

describe('Pagination', () => {
  it('renders a pagination nav landmark', () => {
    render(<BasicPagination />);
    expect(screen.getByRole('navigation', { name: 'pagination' })).toBeInTheDocument();
  });

  it('renders previous and next controls', () => {
    render(<BasicPagination />);
    expect(screen.getByRole('link', { name: 'Go to previous page' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to next page' })).toBeInTheDocument();
  });

  it('marks the active page with aria-current', () => {
    render(<BasicPagination />);
    expect(screen.getByRole('link', { name: '2' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: '1' })).not.toHaveAttribute('aria-current');
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<BasicPagination />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('removes disabled Previous and Next from the tab order', () => {
    render(
      <Pagination>
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous href="#prev" disabled />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next href="#next" disabled />
          </Pagination.Item>
        </Pagination.List>
      </Pagination>,
    );
    for (const name of ['Go to previous page', 'Go to next page']) {
      const el = screen.getByLabelText(name);
      expect(el).not.toHaveAttribute('href');
      expect(el).toHaveAttribute('aria-disabled', 'true');
      expect(el).toHaveAttribute('tabindex', '-1');
    }
  });
});
