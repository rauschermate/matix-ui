'use client';

import { FunnelChart } from '@matixui/charts/funnel-chart';

export function FunnelChartDefault() {
  return (
    <FunnelChart
      data={[
        { id: 'visits', label: 'Visits', value: 12400 },
        { id: 'signups', label: 'Signups', value: 4900 },
        { id: 'activated', label: 'Activated', value: 2300 },
        { id: 'paid', label: 'Paid', value: 940 },
      ]}
    />
  );
}
export const FunnelChartDefaultCode = `import { FunnelChart } from '@matixui/charts/funnel-chart';

<FunnelChart
  data={[
    { id: 'visits', label: 'Visits', value: 12400 },
    { id: 'signups', label: 'Signups', value: 4900 },
    { id: 'activated', label: 'Activated', value: 2300 },
    { id: 'paid', label: 'Paid', value: 940 },
  ]}
/>`;

export function FunnelChartBare() {
  return (
    <FunnelChart
      showLabels={false}
      showLegend
      data={[
        { id: 'visits', label: 'Visits', value: 12400 },
        { id: 'signups', label: 'Signups', value: 4900 },
        { id: 'activated', label: 'Activated', value: 2300 },
        { id: 'paid', label: 'Paid', value: 940 },
      ]}
    />
  );
}
export const FunnelChartBareCode = `<FunnelChart
  showLabels={false}
  showLegend
  data={[
    { id: 'visits', label: 'Visits', value: 12400 },
    { id: 'signups', label: 'Signups', value: 4900 },
    { id: 'activated', label: 'Activated', value: 2300 },
    { id: 'paid', label: 'Paid', value: 940 },
  ]}
/>`;
