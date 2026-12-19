'use client';

import type { ChartPalette } from '@matixui/charts';
import { paletteControl } from '@/components/charts-playground/palette-control';
import { Treemap } from '@matixui/charts/treemap';
import type { TreemapColorBy, TreemapFill } from '@matixui/charts/treemap';
import type { ChartFormatters } from '@matixui/charts';
import { buildChartCode } from '@/components/charts-playground/code-gen';
import { renderDataset } from '@/components/charts-playground/dataset';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const data = [
  { id: 'video', label: 'Video', value: 260, secondaryValue: 6.4 },
  { id: 'photos', label: 'Photos', value: 120, secondaryValue: -2.1 },
  { id: 'other', label: 'Other', value: 80, secondaryValue: 0.8 },
  { id: 'docs', label: 'Documents', value: 40, secondaryValue: -4 },
  { id: 'audio', label: 'Audio', value: 25, secondaryValue: 1.6 },
  { id: 'apps', label: 'Apps', value: 55, secondaryValue: -0.6 },
];

const formatters: ChartFormatters = {
  secondaryValue: (value) => `${value > 0 ? '+' : ''}${value}%`,
};

const controls: ControlSpec[] = [
  paletteControl,
  {
    type: 'select',
    prop: 'fill',
    label: 'Fill',
    options: ['solid', 'light', 'gradient'],
    defaultValue: 'light',
  },
  {
    type: 'select',
    prop: 'colorBy',
    label: 'Color by',
    options: ['single', 'id', 'secondaryValue'],
    defaultValue: 'single',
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
      palette={values.palette as ChartPalette}
      data={data}
      fill={values.fill as TreemapFill}
      colorBy={values.colorBy as TreemapColorBy}
      secondaryValueLabel="Change"
      formatters={formatters}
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
const jsxProps = `data={data}
  secondaryValueLabel="Change"
  formatters={{
    secondaryValue: (value) => \`\${value > 0 ? '+' : ''}\${value}%\`,
  }}`;

function buildCode(values: ControlValues) {
  return buildChartCode({
    importName: 'Treemap',
    importPath: '@matixui/charts/treemap',
    datasetCode,
    jsxProps,
    controls,
    values,
  });
}

export const treemapConfig: PlaygroundConfig = {
  controls,
  renderChart,
  buildCode,
};
