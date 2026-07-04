'use client';

import type { CurveType } from '@matix/charts';
import { LineChart } from '@matix/charts/line-chart';
import { formatChangedProps } from '@/components/charts-playground/code-gen';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const revenue = [
  { x: 0, y: 30 },
  { x: 1, y: 45 },
  { x: 2, y: 38 },
  { x: 3, y: 52 },
  { x: 4, y: 61 },
  { x: 5, y: 58 },
];

const cost = [
  { x: 0, y: 20 },
  { x: 1, y: 24 },
  { x: 2, y: 22 },
  { x: 3, y: 28 },
  { x: 4, y: 31 },
  { x: 5, y: 33 },
];

const series = [
  { id: 'revenue', label: 'Revenue', data: revenue },
  { id: 'cost', label: 'Cost', data: cost },
];

const controls: ControlSpec[] = [
  {
    type: 'select',
    prop: 'curve',
    label: 'Curve',
    options: ['curved', 'straight'],
    defaultValue: 'curved',
  },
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
    placeholder: 'Monthly revenue vs cost',
  },
];

function renderChart(values: ControlValues) {
  const label = values.label as string;
  return (
    <LineChart
      series={series}
      curve={values.curve as CurveType}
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

const DATASET_CODE = `const revenue = [
  { x: 0, y: 30 },
  { x: 1, y: 45 },
  { x: 2, y: 38 },
  { x: 3, y: 52 },
  { x: 4, y: 61 },
  { x: 5, y: 58 },
];

const cost = [
  { x: 0, y: 20 },
  { x: 1, y: 24 },
  { x: 2, y: 22 },
  { x: 3, y: 28 },
  { x: 4, y: 31 },
  { x: 5, y: 33 },
];`;

function buildCode(values: ControlValues) {
  const props = formatChangedProps(controls, values);
  const propsBlock = props ? `\n${props}` : '';
  return `import { LineChart } from '@matix/charts/line-chart';

${DATASET_CODE}

<LineChart
  series={[
    { id: 'revenue', label: 'Revenue', data: revenue },
    { id: 'cost', label: 'Cost', data: cost },
  ]}${propsBlock}
/>`;
}

export const lineChartConfig: PlaygroundConfig = {
  componentName: 'LineChart',
  importPath: '@matix/charts/line-chart',
  controls,
  renderChart,
  buildCode,
};
