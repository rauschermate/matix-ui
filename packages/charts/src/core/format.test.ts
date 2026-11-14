import { describe, expect, it } from 'vitest';
import {
  formatChartCategory,
  formatChartSecondaryValue,
  formatChartValue,
  formatChartX,
  formatTickValue,
  formatTimeTick,
  formatTimeValue,
  formatValue,
  formatShare,
} from './format';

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
    expect(formatValue(1_234_567.891).replace(/[^0-9]/g, '')).toBe('1234567891');
  });

  it('does not round small non-zero values to zero', () => {
    expect(formatValue(0.0001)).toContain('1');
    expect(formatValue(0.001)).toContain('1');
    expect(formatValue(0.009)).not.toBe('0');
  });
});

describe('chart formatter callbacks', () => {
  it('passes location context and falls back when callbacks are absent', () => {
    expect(
      formatChartValue(
        0.25,
        { value: (value, context) => `${context.location}:${value * 100}%` },
        {
          location: 'tooltip',
          seriesId: 'conversion',
        },
      ),
    ).toBe('tooltip:25%');
    expect(
      formatChartX(new Date(0), undefined, { location: 'axis', axis: 'x' }, () => 'epoch'),
    ).toBe('epoch');
    expect(
      formatChartCategory(
        'enterprise',
        { category: (value) => value.toUpperCase() },
        { location: 'legend' },
      ),
    ).toBe('ENTERPRISE');
  });

  it('formats secondary values independently and falls back to the value formatter', () => {
    expect(
      formatChartSecondaryValue(
        -4,
        {
          value: (value) => `${value} units`,
          secondaryValue: (value) => `${value}%`,
        },
        { location: 'tooltip' },
      ),
    ).toBe('-4%');
    expect(
      formatChartSecondaryValue(
        -4,
        { value: (value) => `${value} units` },
        { location: 'tooltip' },
      ),
    ).toBe('-4 units');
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

describe('formatShare', () => {
  it('formats a share as a locale percent', () => {
    const percent = (digits: number, value: number) =>
      new Intl.NumberFormat(undefined, {
        style: 'percent',
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(value);
    expect(formatShare(0.075)).toBe(percent(1, 0.075));
    expect(formatShare(0.6)).toBe(percent(0, 0.6));
  });
});
