export const AreaChartDefaultCode = `import { AreaChart } from '@matixui/charts/area-chart';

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

export const AreaChartStackedCode = `<AreaChart
  stacked
  series={[
    { id: 'desktop', label: 'Desktop', data: [/* … */] },
    { id: 'mobile', label: 'Mobile', data: [/* … */] },
  ]}
/>`;

export const AreaChartFillsCode = `<AreaChart fill="solid" series={[/* … */]} />

// fill: 'gradient' (default) | 'opaque' | 'solid'`;

export const AreaChartCategoriesCode = `<AreaChart
  series={[
    {
      id: 'revenue',
      label: 'Revenue',
      data: [
        { x: 'Jun', y: 156 },
        { x: 'Jul', y: 163 },
        // …
        { x: 'Nov', y: 192 },
      ],
    },
  ]}
/>`;

export const AreaChartFillOpacityCode = `<AreaChart fillOpacity={[0.3, 0.02]} series={[/* … */]} />

// number: the 'opaque' fill, or the top of the 'gradient' fill
// [top, bottom]: both ends of the gradient`;
