'use client';

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { styles } from './chart.styles';
import { useMeasuredWidth } from './use-measure';

export interface ChartSurfaceProps {
  /** Fixed pixel height of the plot region. */
  height: number;
  /** Accessible description of the chart — becomes the SVG's img label. */
  label: string;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
  /** SVG content, rendered once the container width is known. */
  children: (width: number) => ReactNode;
  /** Extra non-SVG children (tooltip layer, legend) below the svg. */
  after?: ReactNode;
  onPointerMove?: (event: React.PointerEvent<SVGSVGElement>) => void;
  onPointerLeave?: () => void;
}

/**
 * Measured, width-responsive chart container. The SVG carries `role="img"`
 * with the caller's label; marks inside are aria-hidden decoration. Nothing
 * renders until width is known — one clean paint, no resize flash.
 */
export function ChartSurface({
  height,
  label,
  sx: overrideSx,
  children,
  after,
  onPointerMove,
  onPointerLeave,
}: ChartSurfaceProps) {
  const [ref, width] = useMeasuredWidth<HTMLDivElement>();
  return (
    <div ref={ref} {...stylex.props(styles.container, overrideSx)}>
      {width > 0 && (
        <>
          <svg
            role="img"
            aria-label={label}
            viewBox={`0 0 ${width} ${height}`}
            height={height}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
            {...stylex.props(styles.svg)}
          >
            {children(width)}
          </svg>
          {after}
        </>
      )}
    </div>
  );
}
