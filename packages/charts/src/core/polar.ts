/**
 * Polar geometry helpers shared by the radial charts (pie, radial bar,
 * radar). Angle convention throughout the radial core: **radians**,
 * 0 = 12 o'clock, increasing clockwise — the visual convention every
 * charting library trains users on. Public component props take degrees
 * and convert at the boundary.
 */

export interface Point {
  x: number;
  y: number;
}

export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Polar → cartesian with the 0-at-top, clockwise angle convention. */
export function polarToCartesian(cx: number, cy: number, radius: number, angle: number): Point {
  return {
    x: cx + radius * Math.sin(angle),
    y: cy - radius * Math.cos(angle),
  };
}

export const TAU = Math.PI * 2;
