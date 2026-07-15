'use client';

import * as stylex from '@stylexjs/stylex';
import { bgSlot, styles, toneBg } from './chart.styles';

export type TooltipColorTone = 'negative' | 'neutral' | 'positive';

export interface TooltipRow {
  seriesIndex: number;
  colorIndex?: number;
  colorTone?: TooltipColorTone;
  label: string;
  value: string;
}

export interface TooltipProps {
  /** Anchor x in container pixels (usually the snapped datum position). */
  x: number;
  /** Anchor y in container pixels. */
  y: number;
  /** Container width — the tooltip flips sides past the midpoint. */
  containerWidth: number;
  title?: string;
  rows: readonly TooltipRow[];
}

const OFFSET = 12;

/**
 * Hover tooltip. Values are real data points, never interpolations.
 * Position is data-driven geometry, applied via a StyleX dynamic style.
 */
export function Tooltip({ x, y, containerWidth, title, rows }: TooltipProps) {
  if (rows.length === 0) return null;
  const flip = x > containerWidth / 2;
  const tx = flip ? x - OFFSET : x + OFFSET;
  return (
    <div
      role="presentation"
      {...stylex.props(
        styles.tooltip,
        styles.tooltipPosition(Math.round(tx), Math.round(y), flip ? -100 : 0),
      )}
    >
      {title != null && <div {...stylex.props(styles.tooltipTitle)}>{title}</div>}
      {rows.map((row) => (
        <div key={row.seriesIndex} {...stylex.props(styles.tooltipRow)}>
          <span
            {...stylex.props(
              styles.swatch,
              row.colorTone ? toneBg[row.colorTone] : bgSlot(row.colorIndex ?? row.seriesIndex),
            )}
          />
          <span>{row.label}</span>
          <span {...stylex.props(styles.tooltipValue)}>{row.value}</span>
        </div>
      ))}
    </div>
  );
}
