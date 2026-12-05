'use client';

import { Sparkline } from '@matixui/charts/sparkline';

export function SparklineDefault() {
  return (
    <Sparkline
      data={[
        { x: 0, y: 4 },
        { x: 1, y: 7 },
        { x: 2, y: 5 },
        { x: 3, y: 9 },
        { x: 4, y: 8 },
        { x: 5, y: 12 },
      ]}
      label="Revenue trend, last 6 weeks"
    />
  );
}
export const SparklineDefaultCode = `import { Sparkline } from '@matixui/charts/sparkline';

<Sparkline
  data={[
    { x: 0, y: 4 },
    { x: 1, y: 7 },
    { x: 2, y: 5 },
    { x: 3, y: 9 },
    { x: 4, y: 8 },
    { x: 5, y: 12 },
  ]}
  label="Revenue trend, last 6 weeks"
/>`;

export function SparklineArea() {
  return (
    <Sparkline
      variant="area"
      data={[
        { x: 0, y: 2 },
        { x: 1, y: 6 },
        { x: 2, y: 3 },
        { x: 3, y: 8 },
        { x: 4, y: 5 },
        { x: 5, y: 9 },
      ]}
      colorIndex={1}
      label="Signups trend, last 6 weeks"
    />
  );
}
export const SparklineAreaCode = `<Sparkline
  variant="area"
  data={[/* … */]}
  colorIndex={1}
  label="Signups trend, last 6 weeks"
/>`;
