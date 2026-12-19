'use client';

import type { ChartPalette } from '@matixui/charts';
import { paletteControl } from '@/components/charts-playground/palette-control';
import { FunnelChart } from '@matixui/charts/funnel-chart';
import type { FunnelFill } from '@matixui/charts/funnel-chart';
import { buildChartCode } from '@/components/charts-playground/code-gen';
import { renderDataset } from '@/components/charts-playground/dataset';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const data = [
  { id: 'visits', label: 'Visits', value: 12400 },
  { id: 'signups', label: 'Signups', value: 4900 },
  { id: 'activated', label: 'Activated', value: 2300 },
  { id: 'paid', label: 'Paid', value: 940 },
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
  { type: 'boolean', prop: 'showLabels', label: 'Show labels', defaultValue: true },
  { type: 'boolean', prop: 'showLegend', label: 'Show legend', defaultValue: false },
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
  { type: 'boolean', prop: 'animate', label: 'Animate', defaultValue: true },
  { type: 'boolean', prop: 'showLabel', label: 'Show label', defaultValue: false },
  {
    type: 'string',
    prop: 'label',
    label: 'Label',
    getLabel: (values: ControlValues) =>
      values.showLabel ? 'Label' : 'Label (accessibility only)',
    defaultValue: '',
    placeholder: 'Signup funnel',
  },
];

function renderFunnel(values: ControlValues, dataset: typeof data) {
  const label = values.label as string;
  return (
    <FunnelChart
      palette={values.palette as ChartPalette}
      data={dataset}
      fill={values.fill as FunnelFill}
      showLabels={values.showLabels as boolean}
      showLegend={values.showLegend as boolean}
      height={values.height as number}
      showTooltip={values.showTooltip as boolean}
      animate={values.animate as boolean}
      label={label || undefined}
      showLabel={values.showLabel as boolean}
    />
  );
}

const datasetCode = renderDataset([[{ name: 'data', data }]]);

export const funnelChartConfig: PlaygroundConfig = {
  controls,
  renderChart: (values) => renderFunnel(values, data),
  buildCode: (values) =>
    buildChartCode({
      importName: 'FunnelChart',
      importPath: '@matixui/charts/funnel-chart',
      datasetCode,
      jsxProps: 'data={data}',
      controls,
      values,
    }),
};
