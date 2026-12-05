'use client';

import { buildChartCode } from '@/components/charts-playground/code-gen';
import { renderDataset } from '@/components/charts-playground/dataset';
import type { PlaygroundConfig } from '@/components/charts-playground/types';
import { pieControls, renderPie } from '../pie-chart/config';

const data = [
  { id: 'ios', label: 'iOS', value: 55 },
  { id: 'android', label: 'Android', value: 38 },
  { id: 'web', label: 'Web', value: 7 },
];

// Same PieChart component as /charts/pie-chart — a donut is just an
// innerRadius; this page defaults to the donut look.
const controls = pieControls({ innerRadius: 0.65, paddingAngle: 2 });
const datasetCode = renderDataset([[{ name: 'data', data }]]);

export const donutChartConfig: PlaygroundConfig = {
  controls,
  renderChart: (values) => renderPie(values, data),
  buildCode: (values) =>
    buildChartCode({
      importName: 'PieChart',
      importPath: '@matixui/charts/pie-chart',
      datasetCode,
      // What makes this page a donut is a non-default innerRadius, so the
      // generated code must always carry the current ring props — they go
      // in jsxProps (live values) instead of the changed-prop diff.
      jsxProps: `data={data}\n  innerRadius={${values.innerRadius}}\n  paddingAngle={${values.paddingAngle}}`,
      controls: controls.filter((c) => c.prop !== 'innerRadius' && c.prop !== 'paddingAngle'),
      values,
    }),
};
