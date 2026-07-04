import { describe, expect, it } from 'vitest';
import { timeTicks } from './time';

const ms = (iso: string) => new Date(iso).getTime();

describe('timeTicks', () => {
  it('picks hour boundaries for a day span', () => {
    const { values, unit } = timeTicks(ms('2026-03-02T00:00:00'), ms('2026-03-03T00:00:00'), 8);
    expect(unit).toBe('hour');
    for (const t of values) {
      const d = new Date(t);
      expect(d.getMinutes()).toBe(0);
      expect(d.getHours() % 3).toBe(0);
    }
  });

  it('picks day boundaries (midnight) for a two-week span', () => {
    const { values, unit } = timeTicks(ms('2026-03-01'), ms('2026-03-15'), 10);
    expect(unit).toBe('day');
    for (const t of values) {
      const d = new Date(t);
      expect(d.getHours()).toBe(0);
      expect(d.getMinutes()).toBe(0);
    }
  });

  it('picks ISO Mondays for a ~2-month span', () => {
    const { values, unit } = timeTicks(ms('2026-03-01'), ms('2026-05-01'), 8);
    expect(unit).toBe('week');
    for (const t of values) {
      expect(new Date(t).getDay()).toBe(1); // Monday
    }
  });

  it('picks month starts for a year span', () => {
    const { values, unit } = timeTicks(ms('2026-01-15'), ms('2026-12-15'), 10);
    expect(unit).toBe('month');
    for (const t of values) {
      const d = new Date(t);
      expect(d.getDate()).toBe(1);
      expect(d.getHours()).toBe(0);
    }
  });

  it('picks Jan 1 year boundaries for a decade span', () => {
    const { values, unit } = timeTicks(ms('2016-06-01'), ms('2026-06-01'), 10);
    expect(unit).toBe('year');
    for (const t of values) {
      const d = new Date(t);
      expect(d.getMonth()).toBe(0);
      expect(d.getDate()).toBe(1);
    }
  });

  it('multi-year steps land on nice year numbers', () => {
    const { values, unit } = timeTicks(ms('1980-01-01'), ms('2020-01-01'), 5);
    expect(unit).toBe('year');
    for (const t of values) {
      expect(new Date(t).getFullYear() % 10).toBe(0);
    }
  });

  it('all ticks stay inside the domain', () => {
    const start = ms('2026-03-03T07:13:00');
    const stop = ms('2026-03-09T19:47:00');
    const { values } = timeTicks(start, stop, 7);
    expect(values.length).toBeGreaterThan(0);
    for (const t of values) {
      expect(t).toBeGreaterThanOrEqual(start);
      expect(t).toBeLessThanOrEqual(stop);
    }
  });

  it('ticks are strictly ascending', () => {
    const { values } = timeTicks(ms('2026-01-01'), ms('2026-06-01'), 12);
    for (let i = 1; i < values.length; i++) {
      expect(values[i]).toBeGreaterThan(values[i - 1]);
    }
  });

  it('minute and second spans', () => {
    const { unit: minuteUnit } = timeTicks(ms('2026-01-01T10:00'), ms('2026-01-01T11:00'), 10);
    expect(minuteUnit).toBe('minute');
    const { unit: secondUnit } = timeTicks(
      ms('2026-01-01T10:00:00'),
      ms('2026-01-01T10:01:00'),
      10,
    );
    expect(secondUnit).toBe('second');
  });

  it('degenerate domains', () => {
    expect(timeTicks(ms('2026-01-01'), ms('2026-01-01'), 5).values).toEqual([ms('2026-01-01')]);
    expect(timeTicks(ms('2026-01-02'), ms('2026-01-01'), 5).values).toEqual([]);
    expect(timeTicks(ms('2026-01-01'), ms('2026-01-02'), 0).values).toEqual([]);
  });

  it('sub-second domains still yield a tick', () => {
    // A single-point Date series widens to ±0.5ms — no second boundary inside.
    const t0 = ms('2026-03-15T10:23:45.123');
    const { values } = timeTicks(t0 - 0.5, t0 + 0.5, 5);
    expect(values).toHaveLength(1);
    expect(values[0]).toBeGreaterThanOrEqual(t0 - 0.5);
    expect(values[0]).toBeLessThanOrEqual(t0 + 0.5);

    const window = timeTicks(t0, t0 + 300, 5); // 300ms high-frequency window
    expect(window.values.length).toBeGreaterThanOrEqual(1);
  });
});
