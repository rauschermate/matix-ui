import { Playground } from '@/components/charts-playground/playground';
import { lineChartConfig } from './config';

export const metadata = {
  title: 'Line Chart — matix/ui charts',
  description: 'Interactive playground for the LineChart component.',
};

export default function LineChartPlaygroundPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Line Chart</h1>
        <p className="docs-description">
          Multi-series line chart with hover tooltip, legend, and curved or straight
          interpolation. Adjust the props on the right to see the live chart and generated code
          update together.
        </p>
      </header>

      <Playground config={lineChartConfig} />
    </article>
  );
}
