'use client';

import type { ChartPalette } from '@matixui/charts';
import { paletteControl } from '@/components/charts-playground/palette-control';
import { RadarChart } from '@matixui/charts/radar-chart';
import { buildChartCode, renderSeriesJsx } from '@/components/charts-playground/code-gen';
import { renderDataset } from '@/components/charts-playground/dataset';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const categories = ['Speed', 'Reliability', 'Comfort', 'Safety', 'Efficiency', 'Style'];

const apollo = [80, 70, 60, 90, 75, 65];
const zephyr = [65, 85, 90, 70, 60, 80];

const series = [
  { id: 'apollo', label: 'Apollo', data: apollo },
  { id: 'zephyr', label: 'Zephyr', data: zephyr },
];

const controls: ControlSpec[] = [
  paletteControl,
  { type: 'number', prop: 'levels', label: 'Levels', defaultValue: 4, min: 2, max: 8, step: 1 },
  { type: 'number', prop: 'max', label: 'Max', defaultValue: 100, min: 50, max: 150, step: 10 },
  { type: 'boolean', prop: 'showGrid', label: 'Show grid', defaultValue: true },
  {
    type: 'boolean',
    prop: 'showCategoryLabels',
    label: 'Show category labels',
    defaultValue: true,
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
    placeholder: 'Product comparison',
  },
];

function renderChart(values: ControlValues) {
  const label = values.label as string;
  return (
    <RadarChart
      palette={values.palette as ChartPalette}
      categories={categories}
      series={series}
      levels={values.levels as number}
      max={values.max as number}
      showGrid={values.showGrid as boolean}
      showCategoryLabels={values.showCategoryLabels as boolean}
      height={values.height as number}
      showTooltip={values.showTooltip as boolean}
      showLegend={values.showLegend as boolean}
      animate={values.animate as boolean}
      label={label || undefined}
      showLabel={values.showLabel as boolean}
    />
  );
}

const datasetCode = renderDataset([
  [{ name: 'categories', data: categories }],
  [
    { name: 'apollo', data: apollo },
    { name: 'zephyr', data: zephyr },
  ],
]);

const jsxProps = `categories={categories}\n  ${renderSeriesJsx([
  { id: 'apollo', label: 'Apollo', varName: 'apollo' },
  { id: 'zephyr', label: 'Zephyr', varName: 'zephyr' },
])}`;

function buildCode(values: ControlValues) {
  return buildChartCode({
    importName: 'RadarChart',
    importPath: '@matixui/charts/radar-chart',
    datasetCode,
    jsxProps,
    controls,
    values,
  });
}

export const radarChartConfig: PlaygroundConfig = {
  controls,
  renderChart,
  buildCode,
};
