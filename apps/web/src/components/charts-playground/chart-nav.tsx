'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const CHARTS = [
  { href: '/charts/line-chart', label: 'Line Chart' },
  { href: '/charts/area-chart', label: 'Area Chart' },
  { href: '/charts/bar-chart', label: 'Bar Chart' },
  { href: '/charts/horizontal-bar-chart', label: 'Horizontal Bar Chart' },
  { href: '/charts/sparkline', label: 'Sparkline' },
  { href: '/charts/pie-chart', label: 'Pie Chart' },
  { href: '/charts/donut-chart', label: 'Donut Chart' },
  { href: '/charts/radial-bar-chart', label: 'Radial Bar Chart' },
  { href: '/charts/treemap', label: 'Treemap' },
  { href: '/charts/funnel-chart', label: 'Funnel Chart' },
  { href: '/charts/radar-chart', label: 'Radar Chart' },
  { href: '/charts/sankey', label: 'Sankey' },
];

export function ChartNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Chart playgrounds">
      <section className="sidebar-section">
        <p className="sidebar-heading">Charts</p>
        <ul className="sidebar-list">
          {CHARTS.map((chart) => {
            const active = pathname === chart.href;
            return (
              <li key={chart.href}>
                <Link
                  href={chart.href}
                  className="sidebar-link"
                  data-active={active ? 'true' : undefined}
                  aria-current={active ? 'page' : undefined}
                >
                  <span>{chart.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </nav>
  );
}
