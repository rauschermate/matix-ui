import { Playground } from '@/components/charts-playground/playground';
import { barChartConfig } from './config';

export const metadata = {
  title: 'Bar Chart — matix/ui charts',
  description: 'Interactive playground for the BarChart component.',
};

export default function BarChartPlaygroundPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Bar Chart</h1>
        <p className="docs-description">
          Grouped or stacked bar chart over discrete categories, with solid, light, and gradient
          fill treatments. Adjust the props on the right to see the live chart and generated code
          update together.
        </p>
      </header>

      <Playground config={barChartConfig} />
    </article>
  );
}
