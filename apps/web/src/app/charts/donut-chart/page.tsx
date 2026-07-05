import { Playground } from '@/components/charts-playground/playground';
import { donutChartConfig } from './config';

export const metadata = {
  title: 'Donut Chart — matix/ui charts',
  description: 'Interactive playground for the PieChart component in its donut configuration.',
};

export default function DonutChartPlaygroundPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Donut Chart</h1>
        <p className="docs-description">
          The same PieChart component with an inner radius — segments form a ring with a small
          angular gap. Adjust the props on the right to see the live chart and generated code update
          together.
        </p>
      </header>

      <Playground config={donutChartConfig} />
    </article>
  );
}
