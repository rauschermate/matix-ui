import { describe, expect, it } from 'vitest';
import { formatTickValue, formatTimeTick, formatTimeValue, formatValue } from './format';

describe('formatTickValue', () => {
  it('uses standard notation below 10k', () => {
    expect(formatTickValue(0)).toBe('0');
    expect(formatTickValue(9_999)).toMatch(/9[,.]?999/);
  });

  it('compacts from 10k up', () => {
    expect(formatTickValue(12_000)).toMatch(/12\s?[Kk]/);
    expect(formatTickValue(1_500_000)).toMatch(/1[.,]5\s?[Mm]/);
    expect(formatTickValue(-25_000)).toMatch(/25\s?[Kk]/);
  });
});

describe('formatValue', () => {
  it('keeps full precision with grouping', () => {
    expect(formatValue(1_234_567.891).replace(/[^0-9]/g, '')).toBe('123456789');
  });
});

describe('formatTimeTick / formatTimeValue', () => {
  const t = new Date(2026, 2, 5, 14, 30, 45).getTime(); // Mar 5 2026, 14:30:45 local

  it('formats per unit without throwing', () => {
    for (const unit of ['second', 'minute', 'hour', 'day', 'week', 'month', 'year'] as const) {
      expect(formatTimeTick(t, unit).length).toBeGreaterThan(0);
    }
  });

  it('year ticks show the year', () => {
    expect(formatTimeTick(t, 'year')).toContain('2026');
  });

  it('tooltip values always include the date', () => {
    expect(formatTimeValue(t, 'hour')).toContain('2026');
    expect(formatTimeValue(t, 'day')).toContain('2026');
  });
});
