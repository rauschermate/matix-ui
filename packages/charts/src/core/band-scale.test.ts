import { describe, expect, it } from 'vitest';
import { bandScale } from './band-scale';

describe('bandScale', () => {
  it('divides the range into padded bands', () => {
    const s = bandScale(4, [0, 400], { paddingInner: 0, paddingOuter: 0 });
    expect(s.step).toBe(100);
    expect(s.bandwidth).toBe(100);
    expect(s(0)).toBe(0);
    expect(s(3)).toBe(300);
  });

  it('applies inner padding as a gap between bands', () => {
    const s = bandScale(2, [0, 300], { paddingInner: 0.5, paddingOuter: 0 });
    // step = 300 / (2 - 0.5) = 200; bandwidth = 100 (d3-consistent:
    // with paddingOuter 0 there is no leftover — the gap is interior)
    expect(s.step).toBe(200);
    expect(s.bandwidth).toBe(100);
    expect(s(0)).toBe(0);
    expect(s(1)).toBe(200);
  });

  it('applies outer padding before and after', () => {
    const s = bandScale(2, [0, 300], { paddingInner: 0, paddingOuter: 0.5 });
    // step = 300 / (2 + 1) = 100
    expect(s.step).toBe(100);
    expect(s(0)).toBe(50);
    expect(s(1)).toBe(150);
  });

  it('bands stay inside the range with defaults', () => {
    const s = bandScale(5, [0, 500]);
    expect(s(0)).toBeGreaterThanOrEqual(0);
    expect(s(4) + s.bandwidth).toBeLessThanOrEqual(500);
  });

  it('invert snaps to the nearest band index, clamped', () => {
    const s = bandScale(4, [0, 400], { paddingInner: 0, paddingOuter: 0 });
    expect(s.invert(10)).toBe(0);
    expect(s.invert(150)).toBe(1);
    expect(s.invert(399)).toBe(3);
    expect(s.invert(-50)).toBe(0);
    expect(s.invert(4000)).toBe(3);
  });

  it('single band occupies the padded range', () => {
    const s = bandScale(1, [0, 100], { paddingInner: 0, paddingOuter: 0 });
    expect(s.bandwidth).toBe(100);
    expect(s(0)).toBe(0);
  });

  it('zero bands does not blow up', () => {
    const s = bandScale(0, [0, 100]);
    expect(s.invert(50)).toBe(0);
    expect(Number.isFinite(s.step)).toBe(true);
  });

  it('clamps paddingInner to [0, 1]', () => {
    const s = bandScale(2, [0, 100], { paddingInner: 2 });
    expect(s.bandwidth).toBe(0);
    expect(s.bandwidth).toBeGreaterThanOrEqual(0);
  });
});
