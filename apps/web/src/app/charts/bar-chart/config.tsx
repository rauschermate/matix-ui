'use client';

import type { BarFill } from '@matix/charts/bar-chart';
import { BarChart } from '@matix/charts/bar-chart';
import { formatChangedProps } from '@/components/charts-playground/code-gen';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const categories = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

const desktop = [45, 52, 48, 61, 58, 67];
const mobile = [32, 38, 41, 35, 44, 49];

const series = [
  { id: 'desktop', label: 'Desktop', data: desktop },
  { id: 'mobile', label: 'Mobile', data: mobile },
];

const controls: ControlSpec[] = [
  {
    type: 'select',
    prop: 'fill',
    label: 'fill',
    options: ['solid', 'light', 'gradient'],
    defaultValue: 'solid',
  },
  { type: 'boolean', prop: 'stacked', label: 'stacked', defaultValue: false },
  { type: 'number', prop: 'height', label: 'height', defaultValue: 280, min: 160, max: 480, step: 20 },
  { type: 'boolean', prop: 'showXAxis', label: 'showXAxis', defaultValue: true },
  { type: 'boolean', prop: 'showYAxis', label: 'showYAxis', defaultValue: true },
  { type: 'boolean', prop: 'showGrid', label: 'showGrid', defaultValue: true },
  { type: 'boolean', prop: 'showTooltip', label: 'showTooltip', defaultValue: true },
  { type: 'boolean', prop: 'showLegend', label: 'showLegend', defaultValue: true },
  { type: 'boolean', prop: 'animate', label: 'animate', defaultValue: true },
  {
    type: 'string',
    prop: 'label',
    label: 'label',
    defaultValue: '',
    placeholder: 'Accessible chart label',
  },
];

function renderChart(values: ControlValues) {
  const label = values.label as string;
  return (
    <BarChart
      categories={categories}
      series={series}
      fill={values.fill as BarFill}
      stacked={values.stacked as boolean}
      height={values.height as number}
      showXAxis={values.showXAxis as boolean}
      showYAxis={values.showYAxis as boolean}
      showGrid={values.showGrid as boolean}
      showTooltip={values.showTooltip as boolean}
      showLegend={values.showLegend as boolean}
      animate={values.animate as boolean}
      label={label || undefined}
    />
  );
}

const DATASET_CODE = `const categories = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

const desktop = [45, 52, 48, 61, 58, 67];
const mobile = [32, 38, 41, 35, 44, 49];`;

function buildCode(values: ControlValues) {
  const props = formatChangedProps(controls, values);
  const propsBlock = props ? `\n${props}` : '';
  return `import { BarChart } from '@matix/charts/bar-chart';

${DATASET_CODE}

<BarChart
  categories={categories}
  series={[
    { id: 'desktop', label: 'Desktop', data: desktop },
    { id: 'mobile', label: 'Mobile', data: mobile },
  ]}${propsBlock}
/>`;
}

export const barChartConfig: PlaygroundConfig = {
  componentName: 'BarChart',
  importPath: '@matix/charts/bar-chart',
  controls,
  renderChart,
  buildCode,
};
