import { Playground } from '@/components/charts-playground/playground';
import { pieChartConfig } from './config';

export const metadata = {
  title: 'Pie Chart — matix/ui charts',
  description: 'Interactive playground for the PieChart component.',
};

export default function PieChartPlaygroundPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Pie Chart</h1>
        <p className="docs-description">
          Part-to-whole slices around a full disc, with tooltip, legend, and partial-sweep support.
          Adjust the props on the right to see the live chart and generated code update together.
        </p>
      </header>

      <Playground config={pieChartConfig} />
    </article>
  );
}
