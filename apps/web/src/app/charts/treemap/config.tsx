'use client';

import { Treemap } from '@matix/charts/treemap';
import type { TreemapFill } from '@matix/charts/treemap';
import { buildChartCode } from '@/components/charts-playground/code-gen';
import { renderDataset } from '@/components/charts-playground/dataset';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const data = [
  { id: 'video', label: 'Video', value: 260 },
  { id: 'photos', label: 'Photos', value: 120 },
  { id: 'other', label: 'Other', value: 80 },
  { id: 'docs', label: 'Documents', value: 40 },
  { id: 'audio', label: 'Audio', value: 25 },
  { id: 'apps', label: 'Apps', value: 55 },
];

const controls: ControlSpec[] = [
  {
    type: 'select',
    prop: 'fill',
    label: 'Fill',
    options: ['solid', 'light', 'gradient'],
    defaultValue: 'light',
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
  { type: 'boolean', prop: 'showLabels', label: 'Show cell labels', defaultValue: true },
  { type: 'boolean', prop: 'showTooltip', label: 'Show tooltip', defaultValue: true },
  { type: 'boolean', prop: 'showLegend', label: 'Show legend', defaultValue: false },
  { type: 'boolean', prop: 'animate', label: 'Animate', defaultValue: true },
  { type: 'boolean', prop: 'showLabel', label: 'Show label', defaultValue: false },
  {
    type: 'string',
    prop: 'label',
    label: 'Label',
    getLabel: (values: ControlValues) =>
      values.showLabel ? 'Label' : 'Label (accessibility only)',
    defaultValue: '',
    placeholder: 'Storage usage',
  },
];

function renderChart(values: ControlValues) {
  const label = values.label as string;
  return (
    <Treemap
      data={data}
      fill={values.fill as TreemapFill}
      height={values.height as number}
      showLabels={values.showLabels as boolean}
      showTooltip={values.showTooltip as boolean}
      showLegend={values.showLegend as boolean}
      animate={values.animate as boolean}
      label={label || undefined}
      showLabel={values.showLabel as boolean}
    />
  );
}

const datasetCode = renderDataset([[{ name: 'data', data }]]);

function buildCode(values: ControlValues) {
  return buildChartCode({
    importName: 'Treemap',
    importPath: '@matix/charts/treemap',
    datasetCode,
    jsxProps: 'data={data}',
    controls,
    values,
  });
}

export const treemapConfig: PlaygroundConfig = {
  controls,
  renderChart,
  buildCode,
};
