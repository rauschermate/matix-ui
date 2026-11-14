import { ChartNav } from '@/components/charts-playground/chart-nav';

export default function ChartsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="charts-layout">
      <aside className="docs-sidebar">
        <ChartNav />
      </aside>
      <main id="main" className="charts-main">
        {children}
      </main>
    </div>
  );
}
