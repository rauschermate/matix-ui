// No "use client" directive — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './skeleton.styles';

// ── Types ──────────────────────────────────────────────────────────

type SkeletonVariant = 'text' | 'circular' | 'rectangular' | 'rounded';

interface SkeletonProps {
  variant?: SkeletonVariant;
  /** Explicit width — defaults to 100% */
  width?: string | number;
  /** Explicit height */
  height?: string | number;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export function Skeleton({
  variant = 'text',
  width,
  height,
  sx: overrideSx,
}: SkeletonProps) {
  // Width and height are dynamic computed values — allowed to use style prop
  // per section 3.4 of design doc (dynamic values CSS cannot express statically).
  const dimensionStyle: React.CSSProperties | undefined =
    width != null || height != null
      ? {
          width: width != null ? (typeof width === 'number' ? `${width}px` : width) : undefined,
          height: height != null ? (typeof height === 'number' ? `${height}px` : height) : undefined,
        }
      : undefined;

  return (
    <span
      aria-hidden="true"
      style={dimensionStyle}
      {...stylex.props(
        styles.base,
        styles[variant],
        overrideSx,
      )}
    />
  );
}
