import type { TimeTickUnit } from './time';
import type { ChartFormatterContext, ChartFormatters } from './types';

// Formatter construction is expensive; cache per configuration.
const numberFormats = new Map<string, Intl.NumberFormat>();
const timeFormats = new Map<TimeTickUnit, Intl.DateTimeFormat>();

function numberFormat(compact: boolean): Intl.NumberFormat {
  const key = compact ? 'compact' : 'full';
  let fmt = numberFormats.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat(undefined, {
      notation: compact ? 'compact' : 'standard',
      ...(compact ? { maximumFractionDigits: 1 } : { maximumSignificantDigits: 15 }),
    });
    numberFormats.set(key, fmt);
  }
  return fmt;
}

/** Share of a whole as a locale percent: one decimal under 10%, none from 10% up. */
export function formatShare(share: number): string {
  const digits = share < 0.1 ? 1 : 0;
  const key = `share${digits}`;
  let fmt = numberFormats.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat(undefined, {
      style: 'percent',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    numberFormats.set(key, fmt);
  }
  return fmt.format(share);
}

/** Axis-tick number: compact from 10k up ("12K", "1.5M"). */
export function formatTickValue(value: number): string {
  return numberFormat(Math.abs(value) >= 10_000).format(value);
}

/** Tooltip number: up to 15 significant digits with grouping. */
export function formatValue(value: number): string {
  return numberFormat(false).format(value);
}

export function formatChartValue(
  value: number,
  formatters: ChartFormatters | undefined,
  context: ChartFormatterContext,
  fallback: (value: number) => string = formatValue,
): string {
  return formatters?.value?.(value, context) ?? fallback(value);
}

export function formatChartSecondaryValue(
  value: number,
  formatters: ChartFormatters | undefined,
  context: ChartFormatterContext,
): string {
  return (
    formatters?.secondaryValue?.(value, context) ?? formatChartValue(value, formatters, context)
  );
}

export function formatChartX(
  value: number | Date,
  formatters: ChartFormatters | undefined,
  context: ChartFormatterContext,
  fallback: (value: number | Date) => string,
): string {
  return formatters?.x?.(value, context) ?? fallback(value);
}

export function formatChartCategory(
  value: string,
  formatters: ChartFormatters | undefined,
  context: ChartFormatterContext,
): string {
  return formatters?.category?.(value, context) ?? value;
}

const TIME_OPTIONS: Record<TimeTickUnit, Intl.DateTimeFormatOptions> = {
  second: { hour: '2-digit', minute: '2-digit', second: '2-digit' },
  minute: { hour: '2-digit', minute: '2-digit' },
  hour: { hour: '2-digit', minute: '2-digit' },
  day: { month: 'short', day: 'numeric' },
  week: { month: 'short', day: 'numeric' },
  month: { month: 'short', year: '2-digit' },
  year: { year: 'numeric' },
};

/** Axis-tick timestamp, formatted for the unit the ticks landed on. */
export function formatTimeTick(ms: number, unit: TimeTickUnit): string {
  let fmt = timeFormats.get(unit);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(undefined, TIME_OPTIONS[unit]);
    timeFormats.set(unit, fmt);
  }
  return fmt.format(ms);
}

/** Tooltip timestamp: full date, plus time when ticks are sub-day. */
export function formatTimeValue(ms: number, unit: TimeTickUnit): string {
  const subDay = unit === 'second' || unit === 'minute' || unit === 'hour';
  const key = subDay ? 'second' : 'day';
  let fmt = timeFormats.get(`tooltip-${key}` as TimeTickUnit);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...(subDay ? { hour: '2-digit', minute: '2-digit' } : {}),
    });
    timeFormats.set(`tooltip-${key}` as TimeTickUnit, fmt);
  }
  return fmt.format(ms);
}
