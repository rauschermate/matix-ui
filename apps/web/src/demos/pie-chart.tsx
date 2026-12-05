'use client';

import { PieChart } from '@matixui/charts/pie-chart';

export function PieChartDefault() {
  return (
    <PieChart
      data={[
        { id: 'organic', label: 'Organic', value: 4200 },
        { id: 'paid', label: 'Paid', value: 2100 },
        { id: 'referral', label: 'Referral', value: 700 },
      ]}
    />
  );
}
export const PieChartDefaultCode = `import { PieChart } from '@matixui/charts/pie-chart';

<PieChart
  data={[
    { id: 'organic', label: 'Organic', value: 4200 },
    { id: 'paid', label: 'Paid', value: 2100 },
    { id: 'referral', label: 'Referral', value: 700 },
  ]}
/>`;

export function PieChartDonut() {
  return (
    <PieChart
      innerRadius={0.65}
      paddingAngle={2}
      data={[
        { id: 'ios', label: 'iOS', value: 55 },
        { id: 'android', label: 'Android', value: 38 },
        { id: 'web', label: 'Web', value: 7 },
      ]}
    />
  );
}
export const PieChartDonutCode = `<PieChart
  innerRadius={0.65}
  paddingAngle={2}
  data={[
    { id: 'ios', label: 'iOS', value: 55 },
    { id: 'android', label: 'Android', value: 38 },
    { id: 'web', label: 'Web', value: 7 },
  ]}
/>`;

export function PieChartHalf() {
  return (
    <PieChart
      innerRadius={0.65}
      paddingAngle={2}
      startAngle={-90}
      endAngle={90}
      data={[
        { id: 'passed', label: 'Passed', value: 128 },
        { id: 'flaky', label: 'Flaky', value: 14 },
        { id: 'failed', label: 'Failed', value: 6 },
      ]}
    />
  );
}
export const PieChartHalfCode = `<PieChart
  innerRadius={0.65}
  paddingAngle={2}
  startAngle={-90}
  endAngle={90}
  data={[
    { id: 'passed', label: 'Passed', value: 128 },
    { id: 'flaky', label: 'Flaky', value: 14 },
    { id: 'failed', label: 'Failed', value: 6 },
  ]}
/>`;
