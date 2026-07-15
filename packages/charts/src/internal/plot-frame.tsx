import type { ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { PlotRect } from './layout';
import { styles } from './chart.styles';

/** Coordinate parent shared by the SVG and its absolutely positioned overlays. */
export function PlotFrame({ children }: { children: ReactNode }) {
  return <div {...stylex.props(styles.plotFrame)}>{children}</div>;
}

/** Clip definition for data marks; axes and labels stay outside this clip. */
export function PlotClip({ id, plot }: { id: string; plot: PlotRect }) {
  return (
    <clipPath id={id}>
      <rect x={plot.left} y={plot.top} width={plot.width} height={plot.height} />
    </clipPath>
  );
}
