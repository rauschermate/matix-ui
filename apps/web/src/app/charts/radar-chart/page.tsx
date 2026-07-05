import { Playground } from '@/components/charts-playground/playground';
import { radarChartConfig } from './config';

export const metadata = {
  title: 'Radar Chart — matix/ui charts',
  description: 'Interactive playground for the RadarChart component.',
};

export default function RadarChartPlaygroundPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Radar Chart</h1>
        <p className="docs-description">
          Multi-axis comparison over shared category spokes — each series becomes a polygon whose
          vertices ride the spokes. Adjust the props on the right to see the live chart and
          generated code update together.
        </p>
      </header>

      <Playground config={radarChartConfig} />
    </article>
  );
}
