import * as stylex from '@stylexjs/stylex';
import { stopLightSlot, stopSlot } from './chart.styles';

interface SeriesGradientDefsProps {
  id: string;
  colorSlots: readonly number[];
}

/** Diagonal categorical gradients shared by filled and stroked SVG marks. */
export function SeriesGradientDefs({ id, colorSlots }: SeriesGradientDefsProps) {
  const slots = Array.from(new Set(colorSlots));

  return (
    <>
      {slots.map((slot) => (
        <linearGradient key={slot} id={`${id}-s${slot}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" {...stylex.props(stopSlot(slot))} />
          <stop offset="1" {...stylex.props(stopLightSlot(slot))} />
        </linearGradient>
      ))}
    </>
  );
}

export function seriesGradientUrl(id: string, colorSlot: number): string {
  return `url(#${id}-s${colorSlot})`;
}
