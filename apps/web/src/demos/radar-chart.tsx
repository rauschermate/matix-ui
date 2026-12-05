'use client';

import { RadarChart } from '@matixui/charts/radar-chart';

export function RadarChartDefault() {
  return (
    <RadarChart
      categories={['Speed', 'Reliability', 'Comfort', 'Safety', 'Efficiency', 'Style']}
      series={[
        { id: 'apollo', label: 'Apollo', data: [80, 70, 60, 90, 75, 65] },
        { id: 'zephyr', label: 'Zephyr', data: [65, 85, 90, 70, 60, 80] },
      ]}
    />
  );
}
export const RadarChartDefaultCode = `import { RadarChart } from '@matixui/charts/radar-chart';

<RadarChart
  categories={['Speed', 'Reliability', 'Comfort', 'Safety', 'Efficiency', 'Style']}
  series={[
    { id: 'apollo', label: 'Apollo', data: [80, 70, 60, 90, 75, 65] },
    { id: 'zephyr', label: 'Zephyr', data: [65, 85, 90, 70, 60, 80] },
  ]}
/>`;

export function RadarChartSingle() {
  return (
    <RadarChart
      categories={['Combat', 'Stealth', 'Support', 'Mobility', 'Defense']}
      series={[{ id: 'scout', label: 'Scout', data: [40, 90, 55, 85, 45] }]}
    />
  );
}
export const RadarChartSingleCode = `<RadarChart
  categories={['Combat', 'Stealth', 'Support', 'Mobility', 'Defense']}
  series={[{ id: 'scout', label: 'Scout', data: [40, 90, 55, 85, 45] }]}
/>`;
