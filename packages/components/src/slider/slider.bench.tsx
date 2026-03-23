import { renderToString } from 'react-dom/server';
import { bench, describe } from 'vitest';
import { Slider } from './slider';

describe('Slider SSR benchmark', () => {
  bench('renders default Slider', () => {
    renderToString(<Slider aria-label="bench" />);
  });

  bench('renders range Slider', () => {
    renderToString(<Slider aria-label="bench" defaultValue={[20, 80]} />);
  });

  bench('renders Slider with output', () => {
    renderToString(<Slider aria-label="bench" defaultValue={50} showOutput />);
  });
});
