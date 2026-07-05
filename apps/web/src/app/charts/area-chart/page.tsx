import { Playground } from '@/components/charts-playground/playground';
import { areaChartConfig } from './config';

export const metadata = {
  title: 'Area Chart — matix/ui charts',
  description: 'Interactive playground for the AreaChart component.',
};

export default function AreaChartPlaygroundPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Area Chart</h1>
        <p className="docs-description">
          Filled multi-series chart with solid, opaque, or gradient fills, and optional stacking
          into bands. Adjust the props on the right to see the live chart and generated code update
          together.
        </p>
      </header>

      <Playground config={areaChartConfig} />
    </article>
  );
}
