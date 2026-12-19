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

const categories = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

const desktop = [45, 52, 48, 61, 58, 67];
const mobile = [32, 38, 41, 35, 44, 49];

const series = [
  { id: 'desktop', label: 'Desktop', data: desktop },
  { id: 'mobile', label: 'Mobile', data: mobile },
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
  ...cartesianControls('Visits by device'),
];

function renderChart(values: ControlValues) {
  const label = values.label as string;
  return (
    <BarChart
      palette={values.palette as ChartPalette}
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
    { name: 'desktop', data: desktop },
    { name: 'mobile', data: mobile },
  ],
]);

const jsxProps = `categories={categories}\n  ${renderSeriesJsx([
  { id: 'desktop', label: 'Desktop', varName: 'desktop' },
  { id: 'mobile', label: 'Mobile', varName: 'mobile' },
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

export const barChartConfig: PlaygroundConfig = {
  controls,
  renderChart,
  buildCode,
};
