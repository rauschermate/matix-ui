import { bench, describe } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Breadcrumb } from './breadcrumb';

describe('Breadcrumb SSR benchmark', () => {
  bench('render three-level breadcrumb to HTML', () => {
    renderToStaticMarkup(
      <Breadcrumb>
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="/">Home</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item>
            <Breadcrumb.Page>Page</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb>,
    );
  });
});
