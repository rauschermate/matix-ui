import { Playground } from '@/components/charts-playground/playground';
import { treemapConfig } from './config';

export const metadata = {
  title: 'Treemap — matix/ui charts',
  description: 'Interactive playground for the Treemap component.',
};

export default function TreemapPlaygroundPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Treemap</h1>
        <p className="docs-description">
          Proportional-area tiles laid out with the squarified algorithm — big cells label
          themselves, small ones speak through the tooltip. Adjust the props on the right to see the
          live chart and generated code update together.
        </p>
      </header>

      <Playground config={treemapConfig} />
    </article>
  );
}
