import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Slider } from './slider';

describe('Slider SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders default Slider', () => {
        renderToString(<Slider aria-label="bench" />);
      }),
      bench('renders range Slider', () => {
        renderToString(<Slider aria-label="bench" defaultValue={[20, 80]} />);
      }),
      bench('renders Slider with output', () => {
        renderToString(<Slider aria-label="bench" defaultValue={50} />);
      }),
    );
  });
});
