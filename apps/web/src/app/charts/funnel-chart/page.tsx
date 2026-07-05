import { Playground } from '@/components/charts-playground/playground';
import { funnelChartConfig } from './config';

export const metadata = {
  title: 'Funnel Chart — matix/ui charts',
  description: 'Interactive playground for the FunnelChart component.',
};

export default function FunnelChartPlaygroundPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Funnel Chart</h1>
        <p className="docs-description">
          Stage-to-stage conversion as a centered funnel, with tooltip and label gutter support.
          Adjust the props on the right to see the live chart and generated code update together.
        </p>
      </header>

      <Playground config={funnelChartConfig} />
    </article>
  );
}
