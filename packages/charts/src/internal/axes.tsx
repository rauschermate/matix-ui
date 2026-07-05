import * as stylex from '@stylexjs/stylex';
import type { PlotRect } from './layout';
import { styles } from './chart.styles';

export interface TickLabel {
  /** Range (pixel) position along the axis. */
  position: number;
  label: string;
}

/** Bottom axis: baseline + tick labels. Pure SVG output, server-safe. */
export function XAxis({ plot, ticks }: { plot: PlotRect; ticks: readonly TickLabel[] }) {
  const y = plot.top + plot.height;
  return (
    <g aria-hidden="true">
      <line
        x1={plot.left}
        x2={plot.left + plot.width}
        y1={y}
        y2={y}
        {...stylex.props(styles.axisLine)}
      />
      {ticks.map((tick) => (
        <text
          key={tick.position}
          x={tick.position}
          y={y + 16}
          textAnchor="middle"
          {...stylex.props(styles.axisTick)}
        >
          {tick.label}
        </text>
      ))}
    </g>
  );
}

/** Left axis: right-aligned tick labels, no axis line (grid carries it). */
export function YAxis({ plot, ticks }: { plot: PlotRect; ticks: readonly TickLabel[] }) {
  return (
    <g aria-hidden="true">
      {ticks.map((tick) => (
        <text
          key={tick.position}
          x={plot.left - 10}
          y={tick.position}
          dy="0.32em"
          textAnchor="end"
          {...stylex.props(styles.axisTick)}
        >
          {tick.label}
        </text>
      ))}
    </g>
  );
}

/**
 * Hairlines at value-axis ticks — recessive, never a full lattice.
 * `axis: 'y'` (default) draws horizontal lines for a vertical value axis;
 * `axis: 'x'` draws vertical lines for a horizontal value axis.
 */
export function Grid({
  plot,
  ticks,
  axis = 'y',
}: {
  plot: PlotRect;
  ticks: readonly TickLabel[];
  axis?: 'x' | 'y';
}) {
  return (
    <g aria-hidden="true">
      {ticks.map((tick) =>
        axis === 'y' ? (
          <line
            key={tick.position}
            x1={plot.left}
            x2={plot.left + plot.width}
            y1={tick.position}
            y2={tick.position}
            {...stylex.props(styles.gridLine)}
          />
        ) : (
          <line
            key={tick.position}
            x1={tick.position}
            x2={tick.position}
            y1={plot.top}
            y2={plot.top + plot.height}
            {...stylex.props(styles.gridLine)}
          />
        ),
      )}
    </g>
  );
}
