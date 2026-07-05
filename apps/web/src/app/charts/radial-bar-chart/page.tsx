import { Playground } from '@/components/charts-playground/playground';
import { radialBarChartConfig } from './config';

export const metadata = {
  title: 'Radial Bar Chart — matix/ui charts',
  description: 'Interactive playground for the RadialBarChart component.',
};

export default function RadialBarChartPlaygroundPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Radial Bar Chart</h1>
        <p className="docs-description">
          Concentric stroked-arc rings compared against a shared scale, with tooltip, legend, and
          partial-sweep gauge support. Adjust the props on the right to see the live chart and
          generated code update together.
        </p>
      </header>

      <Playground config={radialBarChartConfig} />
    </article>
  );
}
