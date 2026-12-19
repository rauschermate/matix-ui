'use client';

import type { ChartPalette } from '@matixui/charts';
import { paletteControl } from '@/components/charts-playground/palette-control';
import type { BarFill } from '@matixui/charts/bar-chart';
import { BarChart } from '@matixui/charts/bar-chart';
import {
  barShapeControls,
  cartesianControls,
} from '@/components/charts-playground/cartesian-controls';
import { buildChartCode, renderSeriesJsx } from '@/components/charts-playground/code-gen';
import { renderDataset } from '@/components/charts-playground/dataset';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const categories = ['Support', 'Sales', 'Engineering', 'Marketing', 'Product'];

const q1 = [12, 18, 34, 9, 21];
const q2 = [15, 16, 38, 13, 24];

const series = [
  { id: 'q1', label: 'Q1', data: q1 },
  { id: 'q2', label: 'Q2', data: q2 },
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
  { type: 'boolean', prop: 'stacked', label: 'Stacked', defaultValue: false },
  ...barShapeControls(),
  ...cartesianControls('Headcount by team'),
];

function renderChart(values: ControlValues) {
  const label = values.label as string;
  return (
    <BarChart
      palette={values.palette as ChartPalette}
      orientation="horizontal"
      categories={categories}
      series={series}
      fill={values.fill as BarFill}
      stacked={values.stacked as boolean}
      showValueLabels={values.showValueLabels as boolean}
      barRadius={values.barRadius as number}
      maxBarSize={(values.maxBarSize as number) || undefined}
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

const datasetCode = renderDataset([
  [{ name: 'categories', data: categories }],
  [
    { name: 'q1', data: q1 },
    { name: 'q2', data: q2 },
  ],
]);

const jsxProps = `orientation="horizontal"\n  categories={categories}\n  ${renderSeriesJsx([
  { id: 'q1', label: 'Q1', varName: 'q1' },
  { id: 'q2', label: 'Q2', varName: 'q2' },
])}`;

function buildCode(values: ControlValues) {
  return buildChartCode({
    importName: 'BarChart',
    importPath: '@matixui/charts/bar-chart',
    datasetCode,
    jsxProps,
    controls,
    values,
  });
}

export const horizontalBarChartConfig: PlaygroundConfig = {
  controls,
  renderChart,
  buildCode,
};
