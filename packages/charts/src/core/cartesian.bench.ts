import { describe, test } from 'vitest';
import { bandScale } from './band-scale';
import {
  bisectNearest,
  downsampleIndices,
  downsampleSharedIndices,
  seriesExtent,
  toColumnar,
} from './data';
import { linearScale } from './linear-scale';
import { areaPath, barPath, linePath } from './path';
import { stackExtent, stackSpans } from './stack';
import type { ChartPoint, PathPoint } from './types';

const LARGE_POINT_COUNT = 100_000;
const STACK_POINT_COUNT = 10_000;
const MAX_RENDERED_POINTS = 2_400;
const BAR_COUNT = 2_000;

const largeSeries: ChartPoint[] = Array.from({ length: LARGE_POINT_COUNT }, (_, i) => ({
  x: i,
  y: Math.sin(i / 97) * 38 + Math.cos(i / 331) * 12 + (i % 997 === 0 ? 45 : 0),
}));

const stackXs = Array.from({ length: STACK_POINT_COUNT }, (_, i) => i);
const stackValues = Array.from({ length: 8 }, (_, seriesIndex) =>
  stackXs.map(
    (x) =>
      20 +
      Math.sin(x / (31 + seriesIndex * 7)) * (seriesIndex + 2) +
      (x % (503 + seriesIndex * 11) === 0 ? 10 + seriesIndex : 0),
  ),
);
const hoverXs = Array.from({ length: MAX_RENDERED_POINTS }, (_, i) => i * 0.5);

function continuousPathPipeline(kind: 'line' | 'area', width: number): string {
  const column = toColumnar(largeSeries);
  const xDomain = seriesExtent([column], 'x');
  const yDomain = seriesExtent([column], 'y');
  const kept = downsampleIndices(column.xs, column.ys, Math.max(200, Math.round(width * 2)));
  const xScale = linearScale(xDomain, [48, width - 16]);
  const yScale = linearScale(yDomain, [268, 12]);
  const points: PathPoint[] = kept.map((index) => {
    const y = column.ys[index];
    return y === null ? null : { x: xScale(column.xs[index]), y: yScale(y) };
  });
  return kind === 'line' ? linePath(points, 'curved') : areaPath(points, yScale(0), 'curved');
}

describe('Cartesian chart pipelines', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('builds a curved line path from 100k points', () => {
        continuousPathPipeline('line', 1_200);
      }),
      bench('builds a curved area path from 100k points', () => {
        continuousPathPipeline('area', 1_200);
      }),
      bench('re-lays out a 100k-point line across three viewport widths', () => {
        continuousPathPipeline('line', 320);
        continuousPathPipeline('line', 768);
        continuousPathPipeline('line', 1_440);
      }),
      bench('builds paths for an 8 x 10k diverging stack', () => {
        const fullSpans = stackSpans(stackValues);
        const domain = stackExtent(fullSpans);
        const kept = downsampleSharedIndices(
          stackValues.map((ys) => ({ xs: stackXs, ys })),
          MAX_RENDERED_POINTS,
        );
        const sampledValues = stackValues.map((values) => kept.map((index) => values[index]));
        const spans = stackSpans(sampledValues);
        const xScale = linearScale([0, STACK_POINT_COUNT - 1], [48, 1_184]);
        const yScale = linearScale(domain, [268, 12]);

        for (let seriesIndex = 0; seriesIndex < spans.length; seriesIndex++) {
          const top: PathPoint[] = kept.map((sourceIndex, pointIndex) => ({
            x: xScale(stackXs[sourceIndex]),
            y: yScale(spans[seriesIndex][pointIndex][1]),
          }));
          const bottom: PathPoint[] = kept.map((sourceIndex, pointIndex) => ({
            x: xScale(stackXs[sourceIndex]),
            y: yScale(spans[seriesIndex][pointIndex][0]),
          }));
          areaPath(top, bottom, 'curved');
          linePath(top, 'curved');
        }
      }),
      bench('resolves 1,000 hover positions over 2,400 rendered points', () => {
        for (let i = 0; i < 1_000; i++) {
          bisectNearest(hoverXs, (i * 1199.5) / 999);
        }
      }),
      bench('lays out and builds rounded paths for 2,000 bars', () => {
        const xScale = bandScale(BAR_COUNT, [48, 1_584], { paddingInner: 0.2, paddingOuter: 0.1 });
        const yScale = linearScale([0, 1_000], [388, 12]);
        for (let i = 0; i < BAR_COUNT; i++) {
          const value = 100 + ((i * 47) % 900);
          const y = yScale(value);
          barPath(xScale(i), y, xScale.bandwidth, 388 - y, 4, 'top');
        }
      }),
    );
  });
});
