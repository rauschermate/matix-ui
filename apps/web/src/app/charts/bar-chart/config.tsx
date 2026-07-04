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
    label: 'Fill',
    options: ['solid', 'light', 'gradient'],
    defaultValue: 'solid',
  },
  { type: 'boolean', prop: 'stacked', label: 'Stacked', defaultValue: false },
  { type: 'number', prop: 'height', label: 'Height', defaultValue: 280, min: 160, max: 480, step: 20 },
  { type: 'boolean', prop: 'showXAxis', label: 'Show X axis', defaultValue: true },
  { type: 'boolean', prop: 'showYAxis', label: 'Show Y axis', defaultValue: true },
  { type: 'boolean', prop: 'showGrid', label: 'Show grid', defaultValue: true },
  { type: 'boolean', prop: 'showTooltip', label: 'Show tooltip', defaultValue: true },
  { type: 'boolean', prop: 'showLegend', label: 'Show legend', defaultValue: true },
  { type: 'boolean', prop: 'animate', label: 'Animate', defaultValue: true },
  { type: 'boolean', prop: 'showLabel', label: 'Show label', defaultValue: false },
  {
    type: 'string',
    prop: 'label',
    label: 'Label',
    getLabel: (values) => (values.showLabel ? 'Label' : 'Label (accessibility only)'),
    defaultValue: '',
    placeholder: 'Visits by device',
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
      showLabel={values.showLabel as boolean}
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
