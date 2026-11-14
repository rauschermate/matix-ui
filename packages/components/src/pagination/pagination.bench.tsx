import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Pagination } from './pagination';

describe('Pagination SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render five-item pagination to HTML', () => {
      renderToStaticMarkup(
        <Pagination>
          <Pagination.List>
            <Pagination.Item>
              <Pagination.Previous href="#prev" />
            </Pagination.Item>
            {[1, 2, 3].map((n) => (
              <Pagination.Item key={n}>
                <Pagination.Link href={`#${n}`} active={n === 2}>
                  {n}
                </Pagination.Link>
              </Pagination.Item>
            ))}
            <Pagination.Item>
              <Pagination.Next href="#next" />
            </Pagination.Item>
          </Pagination.List>
        </Pagination>,
      );
    }).run();
  });
});
