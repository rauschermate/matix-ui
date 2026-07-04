'use client';

import type { AreaFill } from '@matix/charts/area-chart';
import { AreaChart } from '@matix/charts/area-chart';
import type { CurveType } from '@matix/charts';
import { formatChangedProps } from '@/components/charts-playground/code-gen';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const organic = [
  { x: 0, y: 22 },
  { x: 1, y: 28 },
  { x: 2, y: 25 },
  { x: 3, y: 34 },
  { x: 4, y: 31 },
  { x: 5, y: 38 },
];

const paid = [
  { x: 0, y: 12 },
  { x: 1, y: 15 },
  { x: 2, y: 18 },
  { x: 3, y: 14 },
  { x: 4, y: 22 },
  { x: 5, y: 20 },
];

const referral = [
  { x: 0, y: 6 },
  { x: 1, y: 9 },
  { x: 2, y: 8 },
  { x: 3, y: 12 },
  { x: 4, y: 10 },
  { x: 5, y: 14 },
];

const series = [
  { id: 'organic', label: 'Organic', data: organic },
  { id: 'paid', label: 'Paid', data: paid },
  { id: 'referral', label: 'Referral', data: referral },
];

const controls: ControlSpec[] = [
  {
    type: 'select',
    prop: 'fill',
    label: 'Fill',
    options: ['solid', 'opaque', 'gradient'],
    defaultValue: 'gradient',
  },
  {
    type: 'select',
    prop: 'curve',
    label: 'Curve',
    options: ['curved', 'straight'],
    defaultValue: 'curved',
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
    placeholder: 'Traffic by channel',
  },
];

function renderChart(values: ControlValues) {
  const label = values.label as string;
  return (
    <AreaChart
      series={series}
      fill={values.fill as AreaFill}
      curve={values.curve as CurveType}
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

const DATASET_CODE = `const organic = [
  { x: 0, y: 22 },
  { x: 1, y: 28 },
  { x: 2, y: 25 },
  { x: 3, y: 34 },
  { x: 4, y: 31 },
  { x: 5, y: 38 },
];

const paid = [
  { x: 0, y: 12 },
  { x: 1, y: 15 },
  { x: 2, y: 18 },
  { x: 3, y: 14 },
  { x: 4, y: 22 },
  { x: 5, y: 20 },
];

const referral = [
  { x: 0, y: 6 },
  { x: 1, y: 9 },
  { x: 2, y: 8 },
  { x: 3, y: 12 },
  { x: 4, y: 10 },
  { x: 5, y: 14 },
];`;

function buildCode(values: ControlValues) {
  const props = formatChangedProps(controls, values);
  const propsBlock = props ? `\n${props}` : '';
  return `import { AreaChart } from '@matix/charts/area-chart';

${DATASET_CODE}

<AreaChart
  series={[
    { id: 'organic', label: 'Organic', data: organic },
    { id: 'paid', label: 'Paid', data: paid },
    { id: 'referral', label: 'Referral', data: referral },
  ]}${propsBlock}
/>`;
}

export const areaChartConfig: PlaygroundConfig = {
  componentName: 'AreaChart',
  importPath: '@matix/charts/area-chart',
  controls,
  renderChart,
  buildCode,
};
