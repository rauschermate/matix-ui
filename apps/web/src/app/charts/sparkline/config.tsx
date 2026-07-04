'use client';

import type { CurveType } from '@matix/charts';
import { Sparkline } from '@matix/charts/sparkline';
import { formatChangedProps } from '@/components/charts-playground/code-gen';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const data = [
  { x: 0, y: 24 },
  { x: 1, y: 28 },
  { x: 2, y: 26 },
  { x: 3, y: 32 },
  { x: 4, y: 30 },
  { x: 5, y: 38 },
  { x: 6, y: 44 },
  { x: 7, y: 40 },
  { x: 8, y: 46 },
  { x: 9, y: 52 },
  { x: 10, y: 49 },
  { x: 11, y: 55 },
  { x: 12, y: 60 },
  { x: 13, y: 58 },
];

const controls: ControlSpec[] = [
  {
    type: 'select',
    prop: 'variant',
    label: 'Variant',
    options: ['line', 'area'],
    defaultValue: 'line',
  },
  {
    type: 'select',
    prop: 'curve',
    label: 'Curve',
    options: ['curved', 'straight'],
    defaultValue: 'curved',
  },
  { type: 'number', prop: 'width', label: 'Width', defaultValue: 120, min: 80, max: 320, step: 20 },
  { type: 'number', prop: 'height', label: 'Height', defaultValue: 32, min: 24, max: 80, step: 4 },
  { type: 'boolean', prop: 'animate', label: 'Animate', defaultValue: false },
  {
    type: 'number',
    prop: 'colorIndex',
    label: 'Color index',
    defaultValue: 0,
    min: 0,
    max: 4,
    step: 1,
  },
  {
    type: 'string',
    prop: 'label',
    label: 'Label (accessibility only)',
    defaultValue: '',
    placeholder: 'Revenue trend, last 30 days',
  },
];

function renderChart(values: ControlValues) {
  const label = values.label as string;
  return (
    <Sparkline
      data={data}
      variant={values.variant as 'line' | 'area'}
      curve={values.curve as CurveType}
      width={values.width as number}
      height={values.height as number}
      animate={values.animate as boolean}
      colorIndex={values.colorIndex as number}
      label={label || undefined}
    />
  );
}

const DATASET_CODE = `const data = [
  { x: 0, y: 24 },
  { x: 1, y: 28 },
  { x: 2, y: 26 },
  { x: 3, y: 32 },
  { x: 4, y: 30 },
  { x: 5, y: 38 },
  { x: 6, y: 44 },
  { x: 7, y: 40 },
  { x: 8, y: 46 },
  { x: 9, y: 52 },
  { x: 10, y: 49 },
  { x: 11, y: 55 },
  { x: 12, y: 60 },
  { x: 13, y: 58 },
];`;

function buildCode(values: ControlValues) {
  const props = formatChangedProps(controls, values);
  const propsBlock = props ? `\n${props}` : '';
  return `import { Sparkline } from '@matix/charts/sparkline';

${DATASET_CODE}

<Sparkline
  data={data}${propsBlock}
/>`;
}

export const sparklineConfig: PlaygroundConfig = {
  componentName: 'Sparkline',
  importPath: '@matix/charts/sparkline',
  controls,
  renderChart,
  buildCode,
};
