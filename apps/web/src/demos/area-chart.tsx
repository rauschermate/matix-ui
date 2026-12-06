'use client';

import { AreaChart } from '@matixui/charts/area-chart';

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

const revenue = [
  { x: 'Jun', y: 156 },
  { x: 'Jul', y: 163 },
  { x: 'Aug', y: 158 },
  { x: 'Sep', y: 171 },
  { x: 'Oct', y: 185 },
  { x: 'Nov', y: 192 },
];

export function AreaChartCategories() {
  return <AreaChart series={[{ id: 'revenue', label: 'Revenue', data: revenue }]} />;
}

const visitors = [
  { x: 'Mon', y: 186 },
  { x: 'Tue', y: 305 },
  { x: 'Wed', y: 237 },
  { x: 'Thu', y: 273 },
  { x: 'Fri', y: 209 },
];

export function AreaChartFillOpacity() {
  return (
    <AreaChart
      fillOpacity={[0.3, 0.02]}
      series={[{ id: 'visitors', label: 'Visitors', data: visitors }]}
    />
  );
}
