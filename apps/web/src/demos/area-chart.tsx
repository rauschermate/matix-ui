'use client';

import { AreaChart } from '@matix/charts/area-chart';

export function AreaChartDefault() {
  return (
    <AreaChart
      series={[
        {
          id: 'traffic',
          label: 'Traffic',
          data: [
            { x: 0, y: 20 },
            { x: 1, y: 45 },
            { x: 2, y: 30 },
            { x: 3, y: 55 },
            { x: 4, y: 48 },
          ],
        },
      ]}
    />
  );
}
export const AreaChartDefaultCode = `import { AreaChart } from '@matix/charts/area-chart';

<AreaChart
  series={[
    {
      id: 'traffic',
      label: 'Traffic',
      data: [
        { x: 0, y: 20 },
        { x: 1, y: 45 },
        { x: 2, y: 30 },
        { x: 3, y: 55 },
        { x: 4, y: 48 },
      ],
    },
  ]}
/>`;

export function AreaChartStacked() {
  return (
    <AreaChart
      stacked
      series={[
        {
          id: 'desktop',
          label: 'Desktop',
          data: [
            { x: 0, y: 12 },
            { x: 1, y: 18 },
            { x: 2, y: 15 },
            { x: 3, y: 22 },
          ],
        },
        {
          id: 'mobile',
          label: 'Mobile',
          data: [
            { x: 0, y: 8 },
            { x: 1, y: 14 },
            { x: 2, y: 19 },
            { x: 3, y: 17 },
          ],
        },
      ]}
    />
  );
}
export const AreaChartStackedCode = `<AreaChart
  stacked
  series={[
    { id: 'desktop', label: 'Desktop', data: [/* … */] },
    { id: 'mobile', label: 'Mobile', data: [/* … */] },
  ]}
/>`;

export function AreaChartFills() {
  const data = [
    { x: 0, y: 14 },
    { x: 1, y: 22 },
    { x: 2, y: 18 },
    { x: 3, y: 27 },
    { x: 4, y: 23 },
  ];
  return <AreaChart fill="solid" series={[{ id: 'orders', label: 'Orders', data }]} />;
}
export const AreaChartFillsCode = `<AreaChart fill="solid" series={[/* … */]} />

// fill: 'gradient' (default) | 'opaque' | 'solid'`;
