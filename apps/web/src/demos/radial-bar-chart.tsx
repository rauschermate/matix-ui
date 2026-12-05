'use client';

import { RadialBarChart } from '@matixui/charts/radial-bar-chart';

export function RadialBarChartDefault() {
  return (
    <RadialBarChart
      data={[
        { id: 'sales', label: 'Sales', value: 82 },
        { id: 'marketing', label: 'Marketing', value: 64 },
        { id: 'support', label: 'Support', value: 45 },
      ]}
    />
  );
}
export const RadialBarChartDefaultCode = `import { RadialBarChart } from '@matixui/charts/radial-bar-chart';

<RadialBarChart
  data={[
    { id: 'sales', label: 'Sales', value: 82 },
    { id: 'marketing', label: 'Marketing', value: 64 },
    { id: 'support', label: 'Support', value: 45 },
  ]}
/>`;

export function RadialBarChartGauge() {
  return (
    <RadialBarChart
      startAngle={-135}
      endAngle={135}
      data={[{ id: 'cpu', label: 'CPU usage', value: 72 }]}
      max={100}
    />
  );
}
export const RadialBarChartGaugeCode = `<RadialBarChart
  startAngle={-135}
  endAngle={135}
  data={[{ id: 'cpu', label: 'CPU usage', value: 72 }]}
  max={100}
/>`;
