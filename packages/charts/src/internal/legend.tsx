import * as stylex from '@stylexjs/stylex';
import type { ChartSeries } from '../core/types';
import { bgSlot, resolveColorSlot, styles } from './chart.styles';

/**
 * Legend row. Rendered whenever a chart has ≥ 2 series — identity must
 * never be color-alone. A single series needs no legend; the surrounding
 * heading names it. Server-safe.
 */
export function Legend({
  series,
  label = 'Chart legend',
}: {
  series: readonly ChartSeries[];
  label?: string;
}) {
  if (series.length < 2) return null;
  return (
    <ul aria-label={label} {...stylex.props(styles.legend)}>
      {series.map((s, i) => (
        <li key={s.id} {...stylex.props(styles.legendItem)}>
          <span
            aria-hidden="true"
            {...stylex.props(styles.swatch, bgSlot(resolveColorSlot(s, i)))}
          />
          {s.label ?? s.id}
        </li>
      ))}
    </ul>
  );
}
