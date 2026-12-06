export const BarChartDefaultCode = `import { BarChart } from '@matixui/charts/bar-chart';

<BarChart
  categories={['Jan', 'Feb', 'Mar', 'Apr', 'May']}
  series={[{ id: 'revenue', label: 'Revenue', data: [12_000, 18_500, 9_400, 21_000, 16_200] }]}
/>`;

export const BarChartGroupedCode = `<BarChart
  categories={['Q1', 'Q2', 'Q3', 'Q4']}
  series={[
    { id: 'plan', label: 'Plan', data: [40, 45, 50, 55] },
    { id: 'actual', label: 'Actual', data: [38, 47, 44, 60] },
  ]}
/>`;

export const BarChartStackedCode = `<BarChart
  categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
  series={[
    { id: 'organic', label: 'Organic', data: [12, 15, 10, 18, 14] },
    { id: 'paid', label: 'Paid', data: [8, 6, 9, 7, 11] },
  ]}
  stacked
/>`;

export const BarChartFillsCode = `<BarChart fill="light" categories={[/* … */]} series={[/* … */]} />

// fill: 'solid' (default) | 'light' | 'gradient'`;

export const BarChartHorizontalCode = `<BarChart
  orientation="horizontal"
  categories={['Support', 'Sales', 'Engineering', 'Marketing']}
  series={[{ id: 'headcount', label: 'Headcount', data: [12, 18, 34, 9] }]}
/>`;

export const BarChartValueLabelsCode = `<BarChart
  orientation="horizontal"
  showValueLabels
  showXAxis={false}
  showGrid={false}
  barRadius={6}
  maxBarSize={32}
  categories={['Direct', 'Search', 'Social', 'Referral', 'Email']}
  series={[{ id: 'visitors', label: 'Visitors', data: [12_840, 18_420, 9_630, 5_210, 2_970] }]}
/>`;
