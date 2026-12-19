'use client';

import type { ChartPalette } from '@matixui/charts';
import { paletteControl } from '@/components/charts-playground/palette-control';
import { RadialBarChart } from '@matixui/charts/radial-bar-chart';
import type { RadialBarFill } from '@matixui/charts/radial-bar-chart';
import { buildChartCode } from '@/components/charts-playground/code-gen';
import { renderDataset } from '@/components/charts-playground/dataset';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const data = [
  { id: 'sales', label: 'Sales', value: 82 },
  { id: 'marketing', label: 'Marketing', value: 64 },
  { id: 'support', label: 'Support', value: 45 },
  { id: 'rd', label: 'R&D', value: 91 },
];

const controls: ControlSpec[] = [
  paletteControl,
  {
    type: 'select',
    prop: 'fill',
    label: 'Fill',
    options: ['solid', 'light', 'gradient'],
    defaultValue: 'solid',
  },
  {
    type: 'number',
    prop: 'startAngle',
    label: 'Start angle',
    defaultValue: 0,
    min: -180,
    max: 180,
    step: 15,
  },
  {
    type: 'number',
    prop: 'endAngle',
    label: 'End angle',
    defaultValue: 270,
    min: 0,
    max: 360,
    step: 15,
  },
  {
    type: 'number',
    prop: 'max',
    label: 'Max',
    defaultValue: 100,
    min: 50,
    max: 500,
    step: 50,
  },
  {
    type: 'number',
    prop: 'height',
    label: 'Height',
    defaultValue: 280,
    min: 160,
    max: 480,
    step: 20,
  },
  { type: 'boolean', prop: 'showTooltip', label: 'Show tooltip', defaultValue: true },
  { type: 'boolean', prop: 'showLegend', label: 'Show legend', defaultValue: true },
  { type: 'boolean', prop: 'animate', label: 'Animate', defaultValue: true },
  { type: 'boolean', prop: 'showLabel', label: 'Show label', defaultValue: false },
  {
    type: 'string',
    prop: 'label',
    label: 'Label',
    getLabel: (values: ControlValues) =>
      values.showLabel ? 'Label' : 'Label (accessibility only)',
    defaultValue: '',
    placeholder: 'Quarterly metrics',
  },
];

function renderRadialBarChart(values: ControlValues) {
  const label = values.label as string;
  return (
    <RadialBarChart
      palette={values.palette as ChartPalette}
      data={data}
      fill={values.fill as RadialBarFill}
      startAngle={values.startAngle as number}
      endAngle={values.endAngle as number}
      max={values.max as number}
      height={values.height as number}
      showTooltip={values.showTooltip as boolean}
      showLegend={values.showLegend as boolean}
      animate={values.animate as boolean}
      label={label || undefined}
      showLabel={values.showLabel as boolean}
    />
  );
}

const datasetCode = renderDataset([[{ name: 'data', data }]]);

export const radialBarChartConfig: PlaygroundConfig = {
  controls,
  renderChart: renderRadialBarChart,
  buildCode: (values) =>
    buildChartCode({
      importName: 'RadialBarChart',
      importPath: '@matixui/charts/radial-bar-chart',
      datasetCode,
      jsxProps: 'data={data}',
      controls,
      values,
    }),
};
