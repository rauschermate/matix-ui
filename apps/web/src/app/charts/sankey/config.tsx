'use client';

import type { ChartPalette } from '@matixui/charts';
import { paletteControl } from '@/components/charts-playground/palette-control';
import { Sankey } from '@matixui/charts/sankey';
import { buildChartCode } from '@/components/charts-playground/code-gen';
import { renderDataset } from '@/components/charts-playground/dataset';
import type {
  ControlSpec,
  ControlValues,
  PlaygroundConfig,
} from '@/components/charts-playground/types';

const nodes = [
  { id: 'visits', label: 'Visits' },
  { id: 'signup', label: 'Signup' },
  { id: 'bounce', label: 'Bounce' },
  { id: 'paid', label: 'Paid' },
  { id: 'churn', label: 'Churn' },
];

const links = [
  { source: 'visits', target: 'signup', value: 60 },
  { source: 'visits', target: 'bounce', value: 40 },
  { source: 'signup', target: 'paid', value: 35 },
  { source: 'signup', target: 'churn', value: 25 },
];

const controls: ControlSpec[] = [
  paletteControl,
  {
    type: 'number',
    prop: 'height',
    label: 'Height',
    defaultValue: 320,
    min: 200,
    max: 520,
    step: 20,
  },
  {
    type: 'number',
    prop: 'nodeWidth',
    label: 'Node width',
    defaultValue: 12,
    min: 6,
    max: 28,
    step: 2,
  },
  {
    type: 'number',
    prop: 'nodePadding',
    label: 'Node padding',
    defaultValue: 12,
    min: 4,
    max: 40,
    step: 2,
  },
  { type: 'boolean', prop: 'showLabels', label: 'Show labels', defaultValue: true },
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
    placeholder: 'User flow',
  },
];

function renderChart(values: ControlValues) {
  const label = values.label as string;
  return (
    <Sankey
      palette={values.palette as ChartPalette}
      nodes={nodes}
      links={links}
      height={values.height as number}
      nodeWidth={values.nodeWidth as number}
      nodePadding={values.nodePadding as number}
      showLabels={values.showLabels as boolean}
      showTooltip={values.showTooltip as boolean}
      animate={values.animate as boolean}
      label={label || undefined}
      showLabel={values.showLabel as boolean}
    />
  );
}

const datasetCode = renderDataset([
  [{ name: 'nodes', data: nodes }],
  [{ name: 'links', data: links }],
]);

function buildCode(values: ControlValues) {
  return buildChartCode({
    importName: 'Sankey',
    importPath: '@matixui/charts/sankey',
    datasetCode,
    jsxProps: 'nodes={nodes}\n  links={links}',
    controls,
    values,
  });
}

export const sankeyConfig: PlaygroundConfig = {
  controls,
  renderChart,
  buildCode,
};
