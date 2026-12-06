import { afterAll, beforeAll, describe, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { BarChart } from './bar-chart';

const BAR_COUNT = 500;
const WIDTH = 1_200;

const categories = Array.from({ length: BAR_COUNT }, (_, i) => `C${i}`);
const series = [
  {
    id: 'revenue',
    label: 'Revenue',
    data: Array.from({ length: BAR_COUNT }, (_, i) => 40 + Math.sin(i / 7) * 30 + (i % 11)),
  },
];

// A category band is about 2px wide here, so 7px always lands on another bar.
const pointerXs = Array.from({ length: 150 }, (_, i) => 60 + i * 7);

describe('BarChart hover benchmark', () => {
  let svg: Element;

  beforeAll(() => {
    const { container } = render(
      <BarChart categories={categories} series={series} width={WIDTH} />,
    );
    svg = container.querySelector('svg[role="img"]')!;
  });

  afterAll(cleanup);

  test('benchmarks', async ({ bench }) => {
    let step = 0;
    await bench(`moves the hover index across a ${BAR_COUNT}-bar chart`, () => {
      // jsdom's PointerEvent drops clientX; a MouseEvent typed `pointermove` keeps it.
      fireEvent(
        svg,
        new MouseEvent('pointermove', {
          clientX: pointerXs[step++ % pointerXs.length],
          clientY: 100,
          bubbles: true,
        }),
      );
    }).run();
  });
});
