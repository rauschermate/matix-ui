'use client';

import { Sankey } from '@matixui/charts/sankey';

export function SankeyDefault() {
  return (
    <Sankey
      nodes={[
        { id: 'visits', label: 'Visits' },
        { id: 'signup', label: 'Signup' },
        { id: 'bounce', label: 'Bounce' },
        { id: 'paid', label: 'Paid' },
        { id: 'churn', label: 'Churn' },
      ]}
      links={[
        { source: 'visits', target: 'signup', value: 60 },
        { source: 'visits', target: 'bounce', value: 40 },
        { source: 'signup', target: 'paid', value: 35 },
        { source: 'signup', target: 'churn', value: 25 },
      ]}
    />
  );
}
export const SankeyDefaultCode = `import { Sankey } from '@matixui/charts/sankey';

<Sankey
  nodes={[
    { id: 'visits', label: 'Visits' },
    { id: 'signup', label: 'Signup' },
    { id: 'bounce', label: 'Bounce' },
    { id: 'paid', label: 'Paid' },
    { id: 'churn', label: 'Churn' },
  ]}
  links={[
    { source: 'visits', target: 'signup', value: 60 },
    { source: 'visits', target: 'bounce', value: 40 },
    { source: 'signup', target: 'paid', value: 35 },
    { source: 'signup', target: 'churn', value: 25 },
  ]}
/>`;

export function SankeyStages() {
  return (
    <Sankey
      nodes={[
        { id: 'oil', label: 'Oil' },
        { id: 'gas', label: 'Gas' },
        { id: 'grid', label: 'Grid' },
        { id: 'homes', label: 'Homes' },
        { id: 'industry', label: 'Industry' },
        { id: 'loss', label: 'Loss' },
      ]}
      links={[
        { source: 'oil', target: 'grid', value: 25 },
        { source: 'gas', target: 'grid', value: 35 },
        { source: 'grid', target: 'homes', value: 30 },
        { source: 'grid', target: 'industry', value: 22 },
        { source: 'grid', target: 'loss', value: 8 },
      ]}
    />
  );
}
export const SankeyStagesCode = `<Sankey
  nodes={[
    { id: 'oil', label: 'Oil' },
    { id: 'gas', label: 'Gas' },
    { id: 'grid', label: 'Grid' },
    { id: 'homes', label: 'Homes' },
    { id: 'industry', label: 'Industry' },
    { id: 'loss', label: 'Loss' },
  ]}
  links={[
    { source: 'oil', target: 'grid', value: 25 },
    { source: 'gas', target: 'grid', value: 35 },
    { source: 'grid', target: 'homes', value: 30 },
    { source: 'grid', target: 'industry', value: 22 },
    { source: 'grid', target: 'loss', value: 8 },
  ]}
/>`;
