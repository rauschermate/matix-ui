import { Playground } from '@/components/charts-playground/playground';
import { sparklineConfig } from './config';

export const metadata = {
  title: 'Sparkline — matix/ui charts',
  description: 'Interactive playground for the Sparkline component.',
};

export default function SparklinePlaygroundPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Sparkline</h1>
        <p className="docs-description">
          An inline, fixed-size trend chart for stat tiles and tables. Renders as a compact line or
          area with curved or straight interpolation, without axes or a legend.
        </p>
      </header>

      <Playground config={sparklineConfig} />
    </article>
  );
}
