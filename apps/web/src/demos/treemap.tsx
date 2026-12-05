'use client';

import { Treemap } from '@matixui/charts/treemap';

export function TreemapDefault() {
  return (
    <Treemap
      data={[
        { id: 'video', label: 'Video', value: 260 },
        { id: 'photos', label: 'Photos', value: 120 },
        { id: 'other', label: 'Other', value: 80 },
        { id: 'docs', label: 'Documents', value: 40 },
      ]}
    />
  );
}
export const TreemapDefaultCode = `import { Treemap } from '@matixui/charts/treemap';

<Treemap
  data={[
    { id: 'video', label: 'Video', value: 260 },
    { id: 'photos', label: 'Photos', value: 120 },
    { id: 'other', label: 'Other', value: 80 },
    { id: 'docs', label: 'Documents', value: 40 },
  ]}
/>`;

export function TreemapBare() {
  return (
    <Treemap
      showLabels={false}
      showLegend
      data={[
        { id: 'chrome', label: 'Chrome', value: 64 },
        { id: 'safari', label: 'Safari', value: 19 },
        { id: 'edge', label: 'Edge', value: 5 },
        { id: 'firefox', label: 'Firefox', value: 3 },
        { id: 'other', label: 'Other', value: 9 },
      ]}
    />
  );
}
export const TreemapBareCode = `<Treemap
  showLabels={false}
  showLegend
  data={[
    { id: 'chrome', label: 'Chrome', value: 64 },
    { id: 'safari', label: 'Safari', value: 19 },
    { id: 'edge', label: 'Edge', value: 5 },
    { id: 'firefox', label: 'Firefox', value: 3 },
    { id: 'other', label: 'Other', value: 9 },
  ]}
/>`;
