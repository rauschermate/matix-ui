import { Playground } from '@/components/charts-playground/playground';
import { horizontalBarChartConfig } from './config';

export const metadata = {
  title: 'Horizontal Bar Chart — matix/ui charts',
  description: 'Interactive playground for the BarChart component in horizontal orientation.',
};

export default function HorizontalBarChartPlaygroundPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Horizontal Bar Chart</h1>
        <p className="docs-description">
          The same BarChart component with a horizontal orientation — bars grow rightward from a
          left category axis, useful for long labels or ranked lists. Adjust the props on the right
          to see the live chart and generated code update together.
        </p>
      </header>

      <Playground config={horizontalBarChartConfig} />
    </article>
  );
}
