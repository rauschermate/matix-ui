import { renderToString } from 'react-dom/server';
import { bench, describe } from 'vitest';
import { AlertBanner } from './alert-banner';

describe('AlertBanner SSR benchmark', () => {
  bench('renders info AlertBanner', () => {
    renderToString(<AlertBanner variant="info" title="Info" description="Some info." />);
  });

  bench('renders all variants', () => {
    renderToString(
      <>
        <AlertBanner variant="info" title="Info" />
        <AlertBanner variant="warning" title="Warning" />
        <AlertBanner variant="error" title="Error" />
        <AlertBanner variant="success" title="Success" />
      </>,
    );
  });
});
