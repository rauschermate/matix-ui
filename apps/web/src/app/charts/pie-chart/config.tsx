'use client';

import type { ChartPalette } from '@matixui/charts';
import { paletteControl } from '@/components/charts-playground/palette-control';
import { PieChart } from '@matixui/charts/pie-chart';
import type { PieFill } from '@matixui/charts/pie-chart';
import { buildChartCode } from '@/components/charts-playground/code-gen';
import { renderDataset } from '@/components/charts-playground/dataset';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const data = [
  { id: 'organic', label: 'Organic', value: 4200 },
  { id: 'paid', label: 'Paid', value: 2100 },
  { id: 'referral', label: 'Referral', value: 700 },
  { id: 'social', label: 'Social', value: 1300 },
];

/**
 * Shared control set for the pie and donut playground pages — same
 * component, different defaults.
 */
export function pieControls(defaults: {
  innerRadius: number;
  paddingAngle: number;
}): ControlSpec[] {
  return [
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
      prop: 'innerRadius',
      label: 'Inner radius',
      defaultValue: defaults.innerRadius,
      min: 0,
      max: 0.9,
      step: 0.05,
    },
    {
      type: 'number',
      prop: 'paddingAngle',
      label: 'Padding angle',
      defaultValue: defaults.paddingAngle,
      min: 0,
      max: 8,
      step: 1,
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
      defaultValue: 360,
      min: 0,
      max: 360,
      step: 15,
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
      placeholder: 'Traffic by source',
    },
  ];
}

export function renderPie(values: ControlValues, dataset: typeof data) {
  const label = values.label as string;
  return (
    <PieChart
      palette={values.palette as ChartPalette}
      data={dataset}
      fill={values.fill as PieFill}
      innerRadius={values.innerRadius as number}
      paddingAngle={values.paddingAngle as number}
      startAngle={values.startAngle as number}
      endAngle={values.endAngle as number}
      height={values.height as number}
      showTooltip={values.showTooltip as boolean}
      showLegend={values.showLegend as boolean}
      animate={values.animate as boolean}
      label={label || undefined}
      showLabel={values.showLabel as boolean}
    />
  );
}

const controls = pieControls({ innerRadius: 0, paddingAngle: 0 });
const datasetCode = renderDataset([[{ name: 'data', data }]]);

export const pieChartConfig: PlaygroundConfig = {
  controls,
  renderChart: (values) => renderPie(values, data),
  buildCode: (values) =>
    buildChartCode({
      importName: 'PieChart',
      importPath: '@matixui/charts/pie-chart',
      datasetCode,
      jsxProps: 'data={data}',
      controls,
      values,
    }),
};
