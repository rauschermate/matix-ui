import { Playground } from '@/components/charts-playground/playground';
import { sankeyConfig } from './config';

export const metadata = {
  title: 'Sankey — matix/ui charts',
  description: 'Interactive playground for the Sankey component.',
};

export default function SankeyPlaygroundPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Sankey</h1>
        <p className="docs-description">
          Weighted flows between nodes laid out in columns, with crossing-reduction relaxation and
          node/link tooltips. Adjust the props on the right to see the live chart and generated code
          update together.
        </p>
      </header>

      <Playground config={sankeyConfig} />
    </article>
  );
}
