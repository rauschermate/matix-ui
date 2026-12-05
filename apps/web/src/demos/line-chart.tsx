'use client';

import { LineChart } from '@matixui/charts/line-chart';

const signups = [
  { x: 0, y: 12 },
  { x: 1, y: 19 },
  { x: 2, y: 15 },
  { x: 3, y: 27 },
  { x: 4, y: 24 },
  { x: 5, y: 33 },
];

export function LineChartDefault() {
  return <LineChart series={[{ id: 'signups', label: 'Signups', data: signups }]} />;
}
export const LineChartDefaultCode = `import { LineChart } from '@matixui/charts/line-chart';

<LineChart
  series={[
    {
      id: 'signups',
      label: 'Signups',
      data: [
        { x: 0, y: 12 },
        { x: 1, y: 19 },
        { x: 2, y: 15 },
        { x: 3, y: 27 },
        { x: 4, y: 24 },
        { x: 5, y: 33 },
      ],
    },
  ]}
/>`;

export function LineChartMultiple() {
  return (
    <LineChart
      series={[
        {
          id: 'revenue',
          label: 'Revenue',
          data: [
            { x: 0, y: 30 },
            { x: 1, y: 45 },
            { x: 2, y: 38 },
            { x: 3, y: 52 },
            { x: 4, y: 61 },
          ],
        },
        {
          id: 'cost',
          label: 'Cost',
          data: [
            { x: 0, y: 20 },
            { x: 1, y: 24 },
            { x: 2, y: 22 },
            { x: 3, y: 28 },
            { x: 4, y: 31 },
          ],
        },
      ]}
    />
  );
}
export const LineChartMultipleCode = `<LineChart
  series={[
    { id: 'revenue', label: 'Revenue', data: [/* … */] },
    { id: 'cost', label: 'Cost', data: [/* … */] },
  ]}
/>`;

export function LineChartTime() {
  return (
    <LineChart
      curve="straight"
      series={[
        {
          id: 'latency',
          label: 'p95 latency',
          data: [
            { x: new Date('2026-01-01'), y: 120 },
            { x: new Date('2026-02-01'), y: 98 },
            { x: new Date('2026-03-01'), y: 134 },
            { x: new Date('2026-04-01'), y: 110 },
            { x: new Date('2026-05-01'), y: 90 },
          ],
        },
      ]}
    />
  );
}
export const LineChartTimeCode = `<LineChart
  curve="straight"
  series={[
    {
      id: 'latency',
      label: 'p95 latency',
      data: [
        { x: new Date('2026-01-01'), y: 120 },
        { x: new Date('2026-02-01'), y: 98 },
        // …
      ],
    },
  ]}
/>`;
