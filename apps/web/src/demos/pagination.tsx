'use client';

import { useState, type MouseEvent } from 'react';
import { Pagination } from '@matixui/components/pagination';

const TOTAL_PAGES = 10;

export function PaginationDefault() {
  const [page, setPage] = useState(2);

  const go = (target: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setPage(Math.min(Math.max(target, 1), TOTAL_PAGES));
  };

  const pages = [1, 2, 3].filter((p) => p <= TOTAL_PAGES);

  return (
    <Pagination>
      <Pagination.List>
        <Pagination.Item>
          <Pagination.Previous href="#" onClick={go(page - 1)} disabled={page === 1} />
        </Pagination.Item>
        {pages.map((p) => (
          <Pagination.Item key={p}>
            <Pagination.Link href="#" active={page === p} onClick={go(p)}>
              {p}
            </Pagination.Link>
          </Pagination.Item>
        ))}
        <Pagination.Item>
          <Pagination.Ellipsis />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#" active={page === TOTAL_PAGES} onClick={go(TOTAL_PAGES)}>
            {TOTAL_PAGES}
          </Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Next href="#" onClick={go(page + 1)} disabled={page === TOTAL_PAGES} />
        </Pagination.Item>
      </Pagination.List>
    </Pagination>
  );
}

export function PaginationDisabled() {
  return (
    <Pagination>
      <Pagination.List>
        <Pagination.Item>
          <Pagination.Previous disabled />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#" active>
            1
          </Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#">2</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Next href="#" />
        </Pagination.Item>
      </Pagination.List>
    </Pagination>
  );
}
