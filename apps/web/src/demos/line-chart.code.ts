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

export const LineChartMultipleCode = `<LineChart
  series={[
    { id: 'revenue', label: 'Revenue', data: [/* … */] },
    { id: 'cost', label: 'Cost', data: [/* … */] },
  ]}
/>`;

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
