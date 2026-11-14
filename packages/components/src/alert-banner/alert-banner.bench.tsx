import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { AlertBanner } from './alert-banner';

describe('AlertBanner SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders info AlertBanner', () => {
        renderToString(<AlertBanner variant="info" title="Info" description="Some info." />);
      }),
      bench('renders all variants', () => {
        renderToString(
          <>
            <AlertBanner variant="info" title="Info" />
            <AlertBanner variant="warning" title="Warning" />
            <AlertBanner variant="error" title="Error" />
            <AlertBanner variant="success" title="Success" />
          </>,
        );
      }),
    );
  });
});
