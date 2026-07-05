import { ticks } from './ticks';

/** The interval a set of time ticks landed on — drives label formatting. */
export type TimeTickUnit = 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';

export interface TimeTicks {
  /** Tick positions as epoch-ms timestamps, ascending. */
  values: number[];
  unit: TimeTickUnit;
}

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY; // approximate — only used to pick the ladder rung
const YEAR = 365 * DAY;

type Rung = readonly [unit: TimeTickUnit, step: number, duration: number];

// Ladder of candidate intervals, ascending. The smallest rung whose duration
// covers span/count wins — same selection strategy as d3-time's tickInterval.
const LADDER: readonly Rung[] = [
  ['second', 1, SECOND],
  ['second', 5, 5 * SECOND],
  ['second', 15, 15 * SECOND],
  ['second', 30, 30 * SECOND],
  ['minute', 1, MINUTE],
  ['minute', 5, 5 * MINUTE],
  ['minute', 15, 15 * MINUTE],
  ['minute', 30, 30 * MINUTE],
  ['hour', 1, HOUR],
  ['hour', 3, 3 * HOUR],
  ['hour', 6, 6 * HOUR],
  ['hour', 12, 12 * HOUR],
  ['day', 1, DAY],
  ['day', 2, 2 * DAY],
  ['week', 1, WEEK],
  ['month', 1, MONTH],
  ['month', 3, 3 * MONTH],
  ['year', 1, YEAR],
];

/** Floor `t` to the start of a local-time boundary for the given rung. */
function floorTo(t: number, unit: TimeTickUnit, step: number): Date {
  const d = new Date(t);
  switch (unit) {
    case 'second':
      d.setMilliseconds(0);
      d.setSeconds(Math.floor(d.getSeconds() / step) * step);
      break;
    case 'minute':
      d.setSeconds(0, 0);
      d.setMinutes(Math.floor(d.getMinutes() / step) * step);
      break;
    case 'hour':
      d.setMinutes(0, 0, 0);
      d.setHours(Math.floor(d.getHours() / step) * step);
      break;
    case 'day':
      d.setHours(0, 0, 0, 0);
      break;
    case 'week': {
      d.setHours(0, 0, 0, 0);
      // ISO week — floor to Monday.
      const dow = (d.getDay() + 6) % 7;
      d.setDate(d.getDate() - dow);
      break;
    }
    case 'month':
      d.setHours(0, 0, 0, 0);
      d.setDate(1);
      d.setMonth(Math.floor(d.getMonth() / step) * step);
      break;
    case 'year':
      d.setHours(0, 0, 0, 0);
      d.setMonth(0, 1);
      break;
  }
  return d;
}

/** Advance `d` (mutating) by one rung step, DST- and month-length-aware. */
function advance(d: Date, unit: TimeTickUnit, step: number): void {
  switch (unit) {
    case 'second':
      d.setSeconds(d.getSeconds() + step);
      break;
    case 'minute':
      d.setMinutes(d.getMinutes() + step);
      break;
    case 'hour':
      d.setHours(d.getHours() + step);
      break;
    case 'day':
      d.setDate(d.getDate() + step);
      break;
    case 'week':
      d.setDate(d.getDate() + 7 * step);
      break;
    case 'month':
      d.setMonth(d.getMonth() + step);
      break;
    case 'year':
      d.setFullYear(d.getFullYear() + step);
      break;
  }
}

/**
 * Calendar-aware tick positions for a time domain (epoch ms), targeting
 * ~count ticks. Ticks land on local-time boundaries (midnight, month starts,
 * ISO Mondays…). Spans past one-year steps fall back to nice year numbers.
 */
export function timeTicks(start: number, stop: number, count: number): TimeTicks {
  if (!(count > 0) || !(stop > start))
    return { values: stop === start ? [start] : [], unit: 'day' };
  const target = (stop - start) / count;

  if (target > YEAR) {
    // Multi-year steps: nice numbers over the year domain.
    const y0 = new Date(start).getFullYear();
    const y1 = new Date(stop).getFullYear();
    const values: number[] = [];
    for (const year of ticks(y0, y1, count)) {
      if (!Number.isInteger(year)) continue;
      const t = new Date(year, 0, 1).getTime();
      if (t >= start && t <= stop) values.push(t);
    }
    return { values, unit: 'year' };
  }

  // Pick the rung *closest* to the target step (by ratio), matching
  // d3-time's tickInterval — always rounding up yields too few ticks.
  let i = LADDER.length - 1;
  for (let j = 0; j < LADDER.length; j++) {
    if (LADDER[j][2] >= target) {
      i = j;
      break;
    }
  }
  const rung: Rung =
    i === 0 || target / LADDER[i - 1][2] >= LADDER[i][2] / target ? LADDER[i] : LADDER[i - 1];
  const [unit, step] = rung;

  const values: number[] = [];
  const d = floorTo(start, unit, step);
  if (d.getTime() < start) advance(d, unit, step);
  while (d.getTime() <= stop) {
    values.push(d.getTime());
    advance(d, unit, step);
  }
  // Sub-second domains (e.g. a single-point Date series widened to ±0.5ms)
  // can straddle no boundary at all — the ladder bottoms out at 1s. One
  // mid-domain tick beats an unlabeled axis.
  if (values.length === 0) values.push(Math.round((start + stop) / 2));
  return { values, unit };
}
