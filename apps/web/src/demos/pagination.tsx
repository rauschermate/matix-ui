'use client';

import { useState, type MouseEvent } from 'react';
import { Pagination } from '@matix/components/pagination';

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
          <Pagination.Previous
            href="#"
            onClick={go(page - 1)}
            disabled={page === 1}
          />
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
          <Pagination.Link
            href="#"
            active={page === TOTAL_PAGES}
            onClick={go(TOTAL_PAGES)}
          >
            {TOTAL_PAGES}
          </Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Next
            href="#"
            onClick={go(page + 1)}
            disabled={page === TOTAL_PAGES}
          />
        </Pagination.Item>
      </Pagination.List>
    </Pagination>
  );
}
export const PaginationDefaultCode = `import { Pagination } from '@matix/components/pagination';

<Pagination>
  <Pagination.List>
    <Pagination.Item><Pagination.Previous href="?page=1" /></Pagination.Item>
    <Pagination.Item><Pagination.Link href="?page=1">1</Pagination.Link></Pagination.Item>
    <Pagination.Item><Pagination.Link href="?page=2" active>2</Pagination.Link></Pagination.Item>
    <Pagination.Item><Pagination.Link href="?page=3">3</Pagination.Link></Pagination.Item>
    <Pagination.Item><Pagination.Ellipsis /></Pagination.Item>
    <Pagination.Item><Pagination.Link href="?page=10">10</Pagination.Link></Pagination.Item>
    <Pagination.Item><Pagination.Next href="?page=3" /></Pagination.Item>
  </Pagination.List>
</Pagination>`;

export function PaginationDisabled() {
  return (
    <Pagination>
      <Pagination.List>
        <Pagination.Item>
          <Pagination.Previous disabled />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#" active>1</Pagination.Link>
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
export const PaginationDisabledCode = `<Pagination>
  <Pagination.List>
    <Pagination.Item><Pagination.Previous disabled /></Pagination.Item>
    <Pagination.Item><Pagination.Link href="?page=1" active>1</Pagination.Link></Pagination.Item>
    <Pagination.Item><Pagination.Link href="?page=2">2</Pagination.Link></Pagination.Item>
    <Pagination.Item><Pagination.Next href="?page=2" /></Pagination.Item>
  </Pagination.List>
</Pagination>`;
