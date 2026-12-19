'use client';

import type { ChartPalette } from '@matixui/charts';
import { paletteControl } from '@/components/charts-playground/palette-control';
import type { CurveType } from '@matixui/charts';
import { LineChart } from '@matixui/charts/line-chart';
import { cartesianControls } from '@/components/charts-playground/cartesian-controls';
import { buildChartCode, renderSeriesJsx } from '@/components/charts-playground/code-gen';
import { renderDataset } from '@/components/charts-playground/dataset';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const revenue = [
  { x: 0, y: 30 },
  { x: 1, y: 45 },
  { x: 2, y: 38 },
  { x: 3, y: 52 },
  { x: 4, y: 61 },
  { x: 5, y: 58 },
];

const cost = [
  { x: 0, y: 20 },
  { x: 1, y: 24 },
  { x: 2, y: 22 },
  { x: 3, y: 28 },
  { x: 4, y: 31 },
  { x: 5, y: 33 },
];

const series = [
  { id: 'revenue', label: 'Revenue', data: revenue },
  { id: 'cost', label: 'Cost', data: cost },
];

const controls: ControlSpec[] = [
  paletteControl,
  {
    type: 'select',
    prop: 'curve',
    label: 'Curve',
    options: ['curved', 'straight'],
    defaultValue: 'curved',
  },
  ...cartesianControls('Monthly revenue vs cost'),
];

function renderChart(values: ControlValues) {
  const label = values.label as string;
  return (
    <LineChart
      palette={values.palette as ChartPalette}
      series={series}
      curve={values.curve as CurveType}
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
  [{ name: 'revenue', data: revenue }],
  [{ name: 'cost', data: cost }],
]);

const jsxProps = renderSeriesJsx([
  { id: 'revenue', label: 'Revenue', varName: 'revenue' },
  { id: 'cost', label: 'Cost', varName: 'cost' },
]);

function buildCode(values: ControlValues) {
  return buildChartCode({
    importName: 'LineChart',
    importPath: '@matixui/charts/line-chart',
    datasetCode,
    jsxProps,
    controls,
    values,
  });
}

export const lineChartConfig: PlaygroundConfig = {
  controls,
  renderChart,
  buildCode,
};
