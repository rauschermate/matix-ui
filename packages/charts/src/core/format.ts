import type { TimeTickUnit } from './time';

// Formatter construction is expensive; cache per configuration.
const numberFormats = new Map<string, Intl.NumberFormat>();
const timeFormats = new Map<TimeTickUnit, Intl.DateTimeFormat>();

function numberFormat(compact: boolean): Intl.NumberFormat {
  const key = compact ? 'compact' : 'full';
  let fmt = numberFormats.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat(undefined, {
      notation: compact ? 'compact' : 'standard',
      maximumFractionDigits: compact ? 1 : 2,
    });
    numberFormats.set(key, fmt);
  }
  return fmt;
}

/** Axis-tick number: compact from 10k up ("12K", "1.5M"). */
export function formatTickValue(value: number): string {
  return numberFormat(Math.abs(value) >= 10_000).format(value);
}

/** Tooltip number: full precision with grouping. */
export function formatValue(value: number): string {
  return numberFormat(false).format(value);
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
